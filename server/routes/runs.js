import { Router } from 'express';
import { z } from 'zod';
import { createAuthMiddleware } from '../auth/middleware.js';
import { newId } from '../auth/security.js';
import { broadcastEvent } from '../realtime/wsHub.js';

const runSchema = z.object({
  levelIndex: z.number().int().min(0).max(19),
  time: z.number().finite().min(0.1).max(86400),
  deaths: z.number().int().min(0).max(100000),
});

const ACHIEVEMENTS = [
  ['first_clear', 50, (s) => s.levelsCleared >= 1],
  ['flawless', 100, (s) => s.perfect],
  ['veteran', 150, (s) => s.totalRuns >= 25],
  ['collector', 200, (s) => s.coins >= 1000],
  ['halfway', 250, (s) => s.levelsCleared >= 10],
  ['legend', 500, (s) => s.allCleared],
];

function xpForRun({ levelIndex, deaths, isBest, firstClear }) {
  return 30 + levelIndex * 6 + (firstClear ? 25 : 0) + (isBest ? 15 : 0) + (deaths === 0 ? 20 : 0);
}

export function createRunsRouter(pool) {
  const router = Router();
  const authenticate = createAuthMiddleware(pool);

  router.post('/', authenticate, async (request, response) => {
    const parsed = runSchema.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Run contains invalid fields',
          fields: parsed.error.issues.map((issue) => issue.path.join('.')),
        },
      });
    }

    const { levelIndex, time, deaths } = parsed.data;
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [levels] = await connection.execute(
        'SELECT level_index FROM game_levels WHERE level_index = ? LIMIT 1',
        [levelIndex],
      );
      if (!levels.length) {
        await connection.rollback();
        return response.status(400).json({
          error: { code: 'INVALID_LEVEL', message: 'The submitted level does not exist' },
        });
      }

      const [progressRows] = await connection.execute(
        'SELECT * FROM player_progress WHERE user_id = ? FOR UPDATE',
        [request.user.id],
      );
      if (!progressRows.length) {
        await connection.rollback();
        return response.status(404).json({
          error: { code: 'PROFILE_NOT_FOUND', message: 'Player progress was not found' },
        });
      }

      const [bestRows] = await connection.execute(
        'SELECT best_run_id, time_seconds, deaths FROM level_bests WHERE user_id = ? AND level_index = ? LIMIT 1',
        [request.user.id, levelIndex],
      );
      const prevBest = bestRows[0] || null;
      const isBest = !prevBest || time < Number(prevBest.time_seconds);
      const firstClear = !prevBest;

      const baseCoins = 25 + levelIndex * 6;
      const penalty = Math.min(Math.floor(baseCoins / 2), deaths * 3);
      const speedBonus = prevBest && time <= Number(prevBest.time_seconds) * 0.9 ? 20 : 0;
      const perfectBonus = deaths === 0 ? 15 : 0;
      const coinsBase = Math.max(8, baseCoins + (isBest ? 10 : 0) + speedBonus + perfectBonus - penalty);
      const diamonds = firstClear ? 2 : (isBest ? 1 : 0);

      const progress = progressRows[0];
      const [achievementRows] = await connection.execute(
        'SELECT achievement_key FROM user_achievements WHERE user_id = ?',
        [request.user.id],
      );
      const owned = new Set(achievementRows.map((row) => row.achievement_key));

      const totalRuns = progress.total_runs + 1;
      const nextCoins = progress.coins + coinsBase;
      const levelsCleared = firstClear
        ? progress.levels_cleared + 1
        : progress.levels_cleared;

      const achievementState = {
        levelsCleared,
        totalRuns,
        coins: nextCoins,
        perfect: deaths === 0,
        allCleared: levelsCleared >= 20,
      };
      const earned = ACHIEVEMENTS.filter(([key, _coins, test]) =>
        !owned.has(key) && test(achievementState)
      );
      const bonusCoins = earned.reduce((sum, [_key, coins]) => sum + coins, 0);
      const coinsEarned = coinsBase + bonusCoins;

      const runId = newId();
      await connection.execute(
        'INSERT INTO game_runs (id, user_id, level_index, time_seconds, deaths, is_best) VALUES (?, ?, ?, ?, ?, ?)',
        [runId, request.user.id, levelIndex, time, deaths, isBest ? 1 : 0],
      );

      if (isBest) {
        await connection.execute(
          `INSERT INTO level_bests (user_id, level_index, best_run_id, time_seconds, deaths)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE best_run_id = VALUES(best_run_id), time_seconds = VALUES(time_seconds), deaths = VALUES(deaths), achieved_at = UTC_TIMESTAMP()`,
          [request.user.id, levelIndex, runId, time, deaths],
        );
      }

      for (const [key] of earned) {
        await connection.execute(
          'INSERT IGNORE INTO achievements (achievement_key) VALUES (?)',
          [key],
        );
        await connection.execute(
          'INSERT IGNORE INTO user_achievements (user_id, achievement_key) VALUES (?, ?)',
          [request.user.id, key],
        );
      }

      const xpEarned = xpForRun({ levelIndex, deaths, isBest, firstClear });
      await connection.execute(
        `UPDATE player_progress SET
          coins = ?, diamonds = ?, xp = ?, levels_cleared = ?, total_runs = ?,
          total_deaths = ?, total_seconds = ?, unlocked_levels = ?, last_played_at = UTC_TIMESTAMP()
         WHERE user_id = ?`,
        [
          progress.coins + coinsEarned,
          progress.diamonds + diamonds,
          progress.xp + xpEarned,
          levelsCleared,
          totalRuns,
          progress.total_deaths + deaths,
          Number(progress.total_seconds) + time,
          Math.max(progress.unlocked_levels, Math.min(20, levelIndex + 2)),
          request.user.id,
        ],
      );

      await connection.commit();
      broadcastEvent('leaderboard_update', {
        username: request.user.username || request.user.displayName || 'Player',
        levelIndex,
        time,
        deaths,
        isBest,
      });
      return response.status(201).json({
        data: {
          runId,
          isBest,
          firstClear,
          coinsEarned,
          diamondsEarned: diamonds,
          xpEarned,
          achievements: earned.map(([id]) => id),
        },
      });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Run submission failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Run could not be saved' },
      });
    } finally {
      connection.release();
    }
  });

  router.get('/me', authenticate, async (request, response) => {
    const rawLevel = request.query.levelIndex;
    const hasLevel = rawLevel !== undefined && rawLevel !== '';
    const levelIndex = hasLevel ? Number(rawLevel) : null;
    if (hasLevel && (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex > 19)) {
      return response.status(400).json({
        error: { code: 'INVALID_LEVEL_INDEX', message: 'Level index must be between 0 and 19' },
      });
    }

    const limit = Math.min(100, Math.max(1, Number.parseInt(String(request.query.limit ?? 50), 10) || 50));
    const offset = Math.max(0, Number.parseInt(String(request.query.offset ?? 0), 10) || 0);

    try {
      const where = hasLevel ? 'WHERE gr.user_id = ? AND gr.level_index = ?' : 'WHERE gr.user_id = ?';
      const params = hasLevel ? [request.user.id, levelIndex] : [request.user.id];

      const [runs] = await pool.query(
        `SELECT gr.id,
                gr.level_index AS level_index,
                gr.level_index AS levelIndex,
                gl.name AS level_name,
                gl.name AS levelName,
                gr.time_seconds AS time_seconds,
                gr.time_seconds AS time,
                gr.deaths,
                gr.is_best AS is_best,
                gr.is_best AS isBest,
                gr.created_at AS created_date,
                gr.created_at AS createdAt
         FROM game_runs gr
         JOIN game_levels gl ON gl.level_index = gr.level_index
         ${where}
         ORDER BY gr.created_at DESC
         LIMIT ${limit} OFFSET ${offset}`,
        params,
      );
      const [[countRow]] = await pool.execute(
        `SELECT COUNT(*) AS total FROM game_runs gr ${where}`,
        params,
      );
      return response.json({
        data: {
          runs,
          total: Number(countRow?.total || 0),
          limit,
          offset,
        },
      });
    } catch (error) {
      console.error('Run history failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Run history is temporarily unavailable' },
      });
    }
  });

  router.get('/summary', async (_request, response) => {
    try {
      const [[runTotals]] = await pool.execute('SELECT COUNT(*) AS runs FROM game_runs');
      const [[fastestRow]] = await pool.execute('SELECT MIN(time_seconds) AS fastest FROM level_bests');
      return response.json({
        data: {
          runs: Number(runTotals?.runs || 0),
          fastest: fastestRow?.fastest != null ? Number(fastestRow.fastest) : null,
        },
      });
    } catch (error) {
      console.error('Public run summary failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Run summary is temporarily unavailable' },
      });
    }
  });

  router.get('/rankings', async (_request, response) => {
    try {
      const [rows] = await pool.execute(
        `SELECT username, display_name AS displayName, avatar_uri AS avatarUri,
                highest_level AS highestLevel, cleared_levels AS clearedLevels,
                total_runs AS totalRuns, total_best_seconds AS totalBestSeconds,
                total_best_deaths AS totalBestDeaths, xp
         FROM vw_global_leaderboard
         WHERE cleared_levels > 0
         ORDER BY highest_level DESC, total_runs DESC, total_best_seconds ASC
         LIMIT 100`,
      );
      return response.json({ data: rows });
    } catch (error) {
      console.error('View rankings query failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Rankings are temporarily unavailable' },
      });
    }
  });

  router.get('/leaderboard', async (request, response) => {
    const levelIndex = request.query.levelIndex === undefined
      ? null
      : Number(request.query.levelIndex);
    if (levelIndex !== null && (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex > 19)) {
      return response.status(400).json({
        error: { code: 'INVALID_LEVEL_INDEX', message: 'Level index must be between 0 and 19' },
      });
    }

    try {
      const where = levelIndex === null ? '' : 'WHERE lb.level_index = ?';
      const params = levelIndex === null ? [] : [levelIndex];
      const [rows] = await pool.execute(
        `SELECT pp.username, pp.avatar_uri AS avatarUri, lb.level_index AS levelIndex,
                lb.time_seconds AS time, lb.deaths, lb.achieved_at AS achievedAt
         FROM level_bests lb
         JOIN player_profiles pp ON pp.user_id = lb.user_id
         ${where}
         ORDER BY lb.time_seconds ASC, lb.deaths ASC
         LIMIT 500`,
        params,
      );
      return response.json({ data: rows });
    } catch (error) {
      console.error('Leaderboard failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Leaderboard is temporarily unavailable' },
      });
    }
  });

  return router;
}

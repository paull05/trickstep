import { Router } from 'express';
import { createAuthMiddleware } from '../auth/middleware.js';

export function createMeRouter(pool) {
  const router = Router();
  const authenticate = createAuthMiddleware(pool);

  router.get('/progress', authenticate, async (request, response) => {
    try {
      const [progressRows] = await pool.execute(
        `SELECT pp.username, pp.avatar_uri, pr.coins, pr.diamonds, pr.xp, pr.levels_cleared,
                pr.total_runs, pr.total_deaths, pr.total_seconds, pr.unlocked_levels,
                pr.selected_skin, pr.daily_claimed_on, pr.daily_streak
         FROM player_progress pr
         JOIN player_profiles pp ON pp.user_id = pr.user_id
         WHERE pr.user_id = ? LIMIT 1`,
        [request.user.id],
      );

      if (!progressRows.length) {
        return response.status(404).json({
          error: { code: 'PROFILE_NOT_FOUND', message: 'Player progress was not found' },
        });
      }

      const [bestRows] = await pool.execute(
        'SELECT level_index, time_seconds, deaths FROM level_bests WHERE user_id = ?',
        [request.user.id],
      );
      const [achievementRows] = await pool.execute(
        'SELECT achievement_key FROM user_achievements WHERE user_id = ?',
        [request.user.id],
      );
      const [skinRows] = await pool.execute(
        'SELECT skin_key FROM user_skins WHERE user_id = ?',
        [request.user.id],
      );

      const progress = progressRows[0];
      const best = Object.fromEntries(bestRows.map((row) => [
        String(row.level_index),
        { time: Number(row.time_seconds), deaths: Number(row.deaths) },
      ]));

      return response.json({
        data: {
          user: request.user,
          record: {
            player_name: progress.username,
            avatar_uri: progress.avatar_uri || null,
            coins: Number(progress.coins),
            dias: Number(progress.diamonds),
            xp: Number(progress.xp),
            levels_cleared: Number(progress.levels_cleared),
            total_runs: Number(progress.total_runs),
            total_deaths: Number(progress.total_deaths),
            total_seconds: Number(progress.total_seconds),
            unlocked: Number(progress.unlocked_levels),
            skin: progress.selected_skin,
            daily_claimed_on: progress.daily_claimed_on
              ? (typeof progress.daily_claimed_on === 'string'
                ? progress.daily_claimed_on.slice(0, 10)
                : new Date(progress.daily_claimed_on).toISOString().slice(0, 10))
              : null,
            daily_streak: Number(progress.daily_streak),
            best,
            achievements: achievementRows.map((row) => row.achievement_key),
            skins: skinRows.map((row) => row.skin_key),
          },
        },
      });
    } catch (error) {
      console.error('Player progress lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Player progress is temporarily unavailable' },
      });
    }
  });

  return router;
}

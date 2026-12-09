import { Router } from 'express';
import { createAuthMiddleware, requireRole } from '../auth/middleware.js';
import { newId } from '../auth/security.js';
import { normalizeIp } from '../auth/securityLog.js';

const EXPORT_TABLES = [
  'roles', 'game_levels', 'users', 'player_profiles', 'player_progress',
  'email_verification_tokens', 'password_reset_tokens', 'auth_sessions',
  'game_runs', 'level_bests', 'play_sessions', 'skins', 'user_skins',
  'achievements', 'user_achievements', 'player_messages', 'login_records', 'audit_logs',
];

function sqlLiteral(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (value instanceof Date) {
    return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
  }
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return `'${text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "''")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')}'`;
}

function summarizeSnapshotTables(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return [];
  return Object.entries(snapshot).map(([tableName, rows]) => ({
    id: tableName,
    table_name: tableName,
    row_count: Array.isArray(rows) ? rows.length : 0,
    payload: Array.isArray(rows) ? rows : [],
  }));
}

function toMysqlTimestamp(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function toMysqlDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

export function createAdminRouter(pool) {
  const router = Router();
  router.use(createAuthMiddleware(pool), requireRole('admin'));

  router.get('/players', async (request, response) => {
    const search = typeof request.query.search === 'string' ? request.query.search.trim().slice(0, 80) : '';
    const limit = Math.min(100, Math.max(1, Number.parseInt(String(request.query.limit ?? 50), 10) || 50));
    const offset = Math.max(0, Number.parseInt(String(request.query.offset ?? 0), 10) || 0);
    try {
      const like = `%${search}%`;
      const [players] = await pool.query(
        `SELECT u.id, u.email, u.email_verified_at AS emailVerifiedAt,
                u.created_at AS created_date, pp.username AS player_name,
                pp.display_name AS display_name, pp.avatar_uri AS avatar_uri,
                pr.coins, pr.diamonds AS dias, pr.xp, pr.levels_cleared,
                pr.total_runs, pr.total_deaths, pr.total_seconds,
                pr.unlocked_levels AS unlocked,
                (SELECT MAX(gr.created_at) FROM game_runs gr WHERE gr.user_id = u.id) AS last_played_at
         FROM users u JOIN player_profiles pp ON pp.user_id = u.id
         JOIN player_progress pr ON pr.user_id = u.id
         WHERE u.role_id = 2 AND (? = '' OR u.email LIKE ? OR pp.username LIKE ?)
         ORDER BY u.created_at DESC LIMIT ${limit} OFFSET ${offset}`,
        [search, like, like],
      );
      const [[count]] = await pool.execute(
        `SELECT COUNT(*) AS count FROM users u JOIN player_profiles pp ON pp.user_id = u.id
         WHERE u.role_id = 2 AND (? = '' OR u.email LIKE ? OR pp.username LIKE ?)`,
        [search, like, like],
      );
      return response.json({ data: { players, total: Number(count.count), limit, offset } });
    } catch (error) {
      console.error('Admin player list failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Player list is unavailable' } });
    }
  });

  router.get('/players/:playerId', async (request, response) => {
    try {
      const [players] = await pool.execute(
        `SELECT u.id, u.email, u.email_verified_at AS emailVerifiedAt,
                u.two_factor_enabled AS twoFactorEnabled, u.totp_enabled AS totpEnabled,
                u.created_at AS created_date, u.updated_at AS updated_date,
                pp.username AS player_name, pp.display_name AS display_name,
                pp.avatar_uri AS avatar_uri, pr.coins, pr.diamonds AS dias, pr.xp,
                pr.levels_cleared, pr.total_runs, pr.total_deaths, pr.total_seconds,
                pr.unlocked_levels AS unlocked, pr.selected_skin AS skin,
                (SELECT MAX(gr.created_at) FROM game_runs gr WHERE gr.user_id = u.id) AS last_played_at
         FROM users u JOIN player_profiles pp ON pp.user_id = u.id
         JOIN player_progress pr ON pr.user_id = u.id
         WHERE u.id = ? AND u.role_id = 2 LIMIT 1`,
        [request.params.playerId],
      );
      if (!players.length) return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });

      const [runs] = await pool.execute(
        `SELECT id, level_index, time_seconds, deaths,
          is_best AS is_best, created_at AS created_date,
          (SELECT username FROM player_profiles WHERE user_id = ?) AS player_name,
          (SELECT name FROM game_levels WHERE level_index = game_runs.level_index) AS level_name
         FROM game_runs WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
        [request.params.playerId, request.params.playerId],
      );
      const [loginHistory] = await pool.execute(
        `SELECT auth_method AS authMethod, ip_address AS ipAddress, outcome, detail, created_at AS createdAt
         FROM login_records WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
        [request.params.playerId],
      );
      const [achievements] = await pool.execute(
        'SELECT achievement_key AS achievementKey, earned_at AS earnedAt FROM user_achievements WHERE user_id = ?',
        [request.params.playerId],
      );
      return response.json({ data: { player: players[0], runs, loginHistory, achievements } });
    } catch (error) {
      console.error('Admin player detail failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Player details are unavailable' } });
    }
  });

  router.post('/players/:playerId/reset-progress', async (request, response) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [players] = await connection.execute('SELECT id FROM users WHERE id = ? AND role_id = 2 FOR UPDATE', [request.params.playerId]);
      if (!players.length) {
        await connection.rollback();
        return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });
      }
      await connection.execute('DELETE FROM user_achievements WHERE user_id = ?', [request.params.playerId]);
      await connection.execute('DELETE FROM level_bests WHERE user_id = ?', [request.params.playerId]);
      await connection.execute('DELETE FROM game_runs WHERE user_id = ?', [request.params.playerId]);
      await connection.execute(
        `UPDATE player_progress SET coins = 0, diamonds = 0, xp = 0, levels_cleared = 0,
         total_runs = 0, total_deaths = 0, total_seconds = 0, unlocked_levels = 1,
         selected_skin = 'pip', daily_claimed_on = NULL, daily_streak = 0 WHERE user_id = ?`,
        [request.params.playerId],
      );
      await connection.execute('DELETE FROM user_skins WHERE user_id = ? AND skin_key <> ?', [request.params.playerId, 'pip']);
      await connection.commit();
      await writeAudit(pool, request, 'player.progress.reset', 'player', request.params.playerId);
      return response.json({ data: { reset: true } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Admin progress reset failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Player progress could not be reset' } });
    } finally {
      connection.release();
    }
  });

  router.post('/players/:playerId/unlock-all', async (request, response) => {
    try {
      const [result] = await pool.execute(
        'UPDATE player_progress SET unlocked_levels = 20 WHERE user_id = ? AND user_id IN (SELECT id FROM users WHERE role_id = 2)',
        [request.params.playerId],
      );
      if (!result.affectedRows) return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });
      await writeAudit(pool, request, 'player.levels.unlocked_all', 'player', request.params.playerId);
      return response.json({ data: { unlockedLevels: 20 } });
    } catch (error) {
      console.error('Admin unlock levels failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Levels could not be unlocked' } });
    }
  });

  router.post('/players/:playerId/reward', async (request, response) => {
    const coins = Math.max(0, Math.min(100000, Number.parseInt(String(request.body?.coins ?? 0), 10) || 0));
    const diamonds = Math.max(0, Math.min(10000, Number.parseInt(String(request.body?.diamonds ?? 0), 10) || 0));
    if (!coins && !diamonds) {
      return response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Provide coins or diamonds to grant' } });
    }
    try {
      const [result] = await pool.execute(
        'UPDATE player_progress SET coins = coins + ?, diamonds = diamonds + ? WHERE user_id = ? AND user_id IN (SELECT id FROM users WHERE role_id = 2)',
        [coins, diamonds, request.params.playerId],
      );
      if (!result.affectedRows) return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });
      await writeAudit(pool, request, 'player.rewarded', 'player', request.params.playerId);
      return response.json({ data: { granted: true, coins, diamonds } });
    } catch (error) {
      console.error('Admin grant reward failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Reward could not be granted' } });
    }
  });

  router.post('/players/:playerId/verify', async (request, response) => {
    try {
      const [result] = await pool.execute(
        'UPDATE users SET email_verified_at = COALESCE(email_verified_at, UTC_TIMESTAMP()) WHERE id = ? AND role_id = 2',
        [request.params.playerId],
      );
      if (!result.affectedRows) return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });
      await writeAudit(pool, request, 'player.email.verified', 'player', request.params.playerId);
      return response.json({ data: { verified: true } });
    } catch (error) {
      console.error('Admin verify email failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Account could not be verified' } });
    }
  });

  router.post('/players/:playerId/reset-mfa', async (request, response) => {
    try {
      const [result] = await pool.execute(
        'UPDATE users SET two_factor_enabled = 0, totp_enabled = 0, totp_secret = NULL, recovery_codes_json = NULL WHERE id = ? AND role_id = 2',
        [request.params.playerId],
      );
      if (!result.affectedRows) return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });
      await writeAudit(pool, request, 'player.mfa.reset', 'player', request.params.playerId);
      return response.json({ data: { reset: true } });
    } catch (error) {
      console.error('Admin reset MFA failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'MFA could not be reset' } });
    }
  });

  router.delete('/players/:playerId', async (request, response) => {
    if (request.params.playerId === request.user.id) {
      return response.status(409).json({ error: { code: 'CANNOT_DELETE_SELF', message: 'You cannot delete your own account here' } });
    }
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.execute('DELETE FROM users WHERE id = ? AND role_id = 2', [request.params.playerId]);
      if (!result.affectedRows) {
        await connection.rollback();
        return response.status(404).json({ error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' } });
      }
      await connection.commit();
      await writeAudit(pool, request, 'player.deleted', 'player', request.params.playerId);
      return response.json({ data: { deleted: true } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Admin player delete failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Player could not be deleted' } });
    } finally {
      connection.release();
    }
  });

  router.get('/logs', async (request, response) => {
    const limit = Math.min(200, Math.max(1, Number.parseInt(String(request.query.limit ?? 50), 10) || 50));
    const offset = Math.max(0, Number.parseInt(String(request.query.offset ?? 0), 10) || 0);
    const event = typeof request.query.event === 'string' ? request.query.event : '';
    const search = typeof request.query.search === 'string' ? request.query.search.trim().slice(0, 100) : '';
    const allowedEvents = new Set(['sign_in', 'sign_up', 'failed_attempt', 'pending_verification']);
    if (event && !allowedEvents.has(event)) {
      return response.status(400).json({ error: { code: 'INVALID_EVENT', message: 'Activity filter is invalid' } });
    }
    try {
      const [auditLogs] = await pool.query(
        `SELECT al.id, al.action, al.target_type AS targetType, al.target_id AS targetId,
                al.ip_address AS ipAddress, al.created_at AS createdAt,
                u.email AS actorEmail
         FROM audit_logs al LEFT JOIN users u ON u.id = al.actor_user_id
         ORDER BY al.created_at DESC LIMIT ${limit}`,
      );
      const where = [];
      const params = [];
      if (event) {
        where.push('lr.outcome = ?');
        params.push(
          event === 'sign_in'
            ? 'success'
            : event === 'sign_up' || event === 'pending_verification'
              ? 'pending_verification'
              : 'failed',
        );
      }
      if (search) {
        where.push('(lr.email LIKE ? OR lr.player_name LIKE ? OR lr.ip_address LIKE ?)');
        const like = `%${search}%`;
        params.push(like, like, like);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const [loginHistory] = await pool.query(
        `SELECT lr.id,
                lr.user_id,
                lr.email,
                COALESCE(lr.player_name, pp.username) AS player_name,
                COALESCE(lr.role_key, r.role_key) AS role,
                lr.auth_method,
                lr.ip_address,
                lr.user_agent AS device,
                lr.request_method,
                lr.request_path,
                lr.status_code,
                lr.latency_ms,
                lr.origin,
                lr.protocol,
                lr.outcome,
                lr.detail,
                CASE WHEN lr.outcome = 'success' THEN 'sign_in'
                     WHEN lr.outcome = 'pending_verification' THEN 'sign_up'
                     ELSE 'failed_attempt' END AS event,
                lr.created_at AS created_date
         FROM login_records lr
         LEFT JOIN users u ON u.id = lr.user_id
         LEFT JOIN roles r ON r.id = u.role_id
         LEFT JOIN player_profiles pp ON pp.user_id = lr.user_id
         ${whereSql}
         ORDER BY lr.created_at DESC
         LIMIT ${limit} OFFSET ${offset}`,
        params,
      );
      const [[matchedCount]] = await pool.execute(
        `SELECT COUNT(*) AS count FROM login_records lr ${whereSql}`,
        params,
      );
      const [eventCounts] = await pool.execute(
        `SELECT outcome, COUNT(*) AS count FROM login_records GROUP BY outcome`,
      );
      const [[recentIntruders]] = await pool.execute(
        `SELECT COUNT(*) AS count FROM login_records
         WHERE outcome = 'failed' AND created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 24 HOUR)`,
      );
      const counts = Object.fromEntries(eventCounts.map((row) => [row.outcome, Number(row.count)]));
      return response.json({
        data: {
          auditLogs,
          loginHistory,
          total: Number(matchedCount?.count || 0),
          stats: {
            signIns: counts.success || 0,
            signUps: counts.pending_verification || 0,
            intruders: counts.failed || 0,
            recent: Number(recentIntruders?.count || 0),
          },
        },
      });
    } catch (error) {
      console.error('Admin logs lookup failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Activity logs are unavailable' } });
    }
  });

  router.get('/stats', async (_request, response) => {
    try {
      const [[players]] = await pool.execute('SELECT COUNT(*) AS count FROM users WHERE role_id = 2');
      const [[runs]] = await pool.execute('SELECT COUNT(*) AS count FROM game_runs');
      const [[playTime]] = await pool.execute('SELECT COALESCE(SUM(total_seconds), 0) AS seconds FROM player_progress');
      const [[deaths]] = await pool.execute('SELECT COALESCE(SUM(total_deaths), 0) AS count FROM player_progress');
      const [recentRuns] = await pool.execute(
        `SELECT gr.id, pp.username AS player_name, gr.level_index,
          gr.time_seconds, gr.deaths, gr.is_best,
          gr.created_at AS created_date,
          gl.name AS level_name
         FROM game_runs gr JOIN player_profiles pp ON pp.user_id = gr.user_id
         JOIN game_levels gl ON gl.level_index = gr.level_index
         ORDER BY gr.created_at DESC LIMIT 20`,
      );
      const [leaders] = await pool.execute(
        `SELECT pp.username, pr.levels_cleared AS levelsCleared, pr.total_runs AS totalRuns,
                pr.xp, pr.coins FROM player_progress pr
         JOIN player_profiles pp ON pp.user_id = pr.user_id
         ORDER BY pr.xp DESC, pr.levels_cleared DESC LIMIT 20`,
      );
      const [clearsByLevel] = await pool.execute(
        'SELECT level_index, COUNT(*) AS count FROM level_bests GROUP BY level_index',
      );
      const [newest] = await pool.execute(
        `SELECT pp.user_id AS id, pp.username AS player_name,
                pr.levels_cleared, u.created_at AS created_date
         FROM player_profiles pp JOIN users u ON u.id = pp.user_id
         JOIN player_progress pr ON pr.user_id = pp.user_id
         WHERE u.role_id = 2 ORDER BY u.created_at DESC LIMIT 5`,
      );
      return response.json({
        data: {
          totalPlayers: Number(players.count),
          totalRuns: Number(runs.count),
          totalDeaths: Number(deaths.count),
          totalSeconds: Number(playTime.seconds),
          recentRuns,
          players: leaders,
          clears: Object.fromEntries(clearsByLevel.map((row) => [row.level_index, Number(row.count)])),
          newest,
        },
      });
    } catch (error) {
      console.error('Admin statistics lookup failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Statistics are unavailable' } });
    }
  });

  router.get('/backups', async (_request, response) => {
    try {
      const [backups] = await pool.execute(
        `SELECT id, created_by_user_id AS createdByUserId, label, snapshot_json,
                created_at AS createdAt, byte_size AS byteSize
         FROM data_backups ORDER BY created_at DESC LIMIT 50`,
      );
      const data = backups.map((row) => {
        const snapshot = typeof row.snapshot_json === 'string'
          ? JSON.parse(row.snapshot_json)
          : row.snapshot_json;
        return {
          id: row.id,
          createdByUserId: row.createdByUserId,
          label: row.label,
          createdAt: row.createdAt,
          byteSize: row.byteSize,
          tables: summarizeSnapshotTables(snapshot),
        };
      });
      return response.json({ data });
    } catch (error) {
      console.error('Admin backup list failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Backups are unavailable' } });
    }
  });

  router.get('/backups/:backupId/download', async (request, response) => {
    try {
      const [rows] = await pool.execute(
        'SELECT label, snapshot_json, created_at FROM data_backups WHERE id = ? LIMIT 1',
        [request.params.backupId],
      );
      if (!rows.length) return response.status(404).json({ error: { code: 'BACKUP_NOT_FOUND', message: 'Backup was not found' } });
      const snapshot = typeof rows[0].snapshot_json === 'string'
        ? JSON.parse(rows[0].snapshot_json)
        : rows[0].snapshot_json;
      response.setHeader('content-type', 'application/json; charset=utf-8');
      response.setHeader('content-disposition', `attachment; filename="trickstep-backup-${request.params.backupId}.json"`);
      return response.send(JSON.stringify({ label: rows[0].label, createdAt: rows[0].created_at, tables: snapshot }, null, 2));
    } catch (error) {
      console.error('Admin backup download failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Backup is unavailable' } });
    }
  });

  router.get('/counts', async (_request, response) => {
    try {
      const tables = ['users', 'player_profiles', 'player_progress', 'game_runs', 'play_sessions', 'player_messages', 'login_records', 'data_backups'];
      const counts = {};
      for (const table of tables) {
        const [[row]] = await pool.query(`SELECT COUNT(*) AS count FROM \`${table}\``);
        counts[table] = Number(row.count);
      }
      return response.json({ data: counts });
    } catch (error) {
      console.error('Admin table counts failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Table counts are unavailable' } });
    }
  });

  router.get('/tables', async (_request, response) => {
    const allowed = [...EXPORT_TABLES, 'data_backups', 'vw_global_leaderboard', 'vw_player_summary'];
    try {
      const list = [];
      for (const name of allowed) {
        const [[row]] = await pool.query(`SELECT COUNT(*) AS count FROM \`${name}\``);
        list.push({
          name,
          kind: name.startsWith('vw_') ? 'view' : 'table',
          count: Number(row.count),
        });
      }
      return response.json({ data: list });
    } catch (error) {
      console.error('Admin table list failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Database tables are unavailable' } });
    }
  });

  router.get('/tables/:tableName', async (request, response) => {
    const allowed = new Set([...EXPORT_TABLES, 'data_backups', 'vw_global_leaderboard', 'vw_player_summary']);
    const tableName = String(request.params.tableName || '');
    if (!allowed.has(tableName)) {
      return response.status(400).json({ error: { code: 'INVALID_TABLE', message: 'Unknown table or view' } });
    }
    try {
      const [rows] = await pool.query(`SELECT * FROM \`${tableName}\` LIMIT 50`);
      const sanitized = rows.map((row) => {
        const copy = { ...row };
        if ('password_hash' in copy && copy.password_hash) copy.password_hash = '[bcrypt hash]';
        if ('token_hash' in copy && copy.token_hash) copy.token_hash = '[sha256 hash]';
        if ('snapshot_json' in copy && copy.snapshot_json) copy.snapshot_json = '[JSON snapshot]';
        if ('avatar_uri' in copy && typeof copy.avatar_uri === 'string' && copy.avatar_uri.length > 60) {
          copy.avatar_uri = `${copy.avatar_uri.slice(0, 42)}… (${copy.avatar_uri.length} chars)`;
        }
        return copy;
      });
      const columns = sanitized.length ? Object.keys(sanitized[0]) : [];
      return response.json({ data: { tableName, columns, rows: sanitized } });
    } catch (error) {
      console.error('Admin table browse failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Table rows are unavailable' } });
    }
  });

  router.post('/backups', async (request, response) => {
    const label = typeof request.body?.label === 'string' ? request.body.label.trim().slice(0, 120) : '';
    if (!label) return response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Backup label is required' } });

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const tables = ['player_progress', 'game_runs', 'level_bests', 'user_skins', 'user_achievements', 'player_messages'];
      const snapshot = {};
      for (const table of tables) {
        const [rows] = await connection.query(`SELECT * FROM \`${table}\``);
        snapshot[table] = rows;
      }
      const json = JSON.stringify(snapshot);
      const id = newId();
      await connection.execute(
        'INSERT INTO data_backups (id, created_by_user_id, label, snapshot_json, byte_size) VALUES (?, ?, ?, ?, ?)',
        [id, request.user.id, label, json, Buffer.byteLength(json)],
      );
      await connection.commit();
      await writeAudit(pool, request, 'backup.created', 'backup', id);
      return response.status(201).json({ data: { id, label, byteSize: Buffer.byteLength(json) } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Admin backup create failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Backup could not be created' } });
    } finally {
      connection.release();
    }
  });

  router.post('/backups/:backupId/restore', async (request, response) => {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT id, snapshot_json FROM data_backups WHERE id = ? LIMIT 1',
        [request.params.backupId],
      );
      if (!rows.length) {
        return response.status(404).json({ error: { code: 'BACKUP_NOT_FOUND', message: 'Backup was not found' } });
      }
      const snapshot = typeof rows[0].snapshot_json === 'string'
        ? JSON.parse(rows[0].snapshot_json)
        : rows[0].snapshot_json;

      await connection.beginTransaction();
      await connection.execute('DELETE FROM level_bests');
      await connection.execute('DELETE FROM game_runs');
      await connection.execute('DELETE FROM user_achievements');
      await connection.execute('DELETE FROM user_skins');
      await connection.execute('DELETE FROM player_messages');

      for (const p of (snapshot.player_progress || [])) {
        await connection.execute(
          `INSERT INTO player_progress (
            user_id, coins, diamonds, xp, levels_cleared, total_runs, total_deaths,
            total_seconds, unlocked_levels, selected_skin, last_played_at, daily_claimed_on, daily_streak
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            coins = VALUES(coins), diamonds = VALUES(diamonds), xp = VALUES(xp),
            levels_cleared = VALUES(levels_cleared), total_runs = VALUES(total_runs),
            total_deaths = VALUES(total_deaths), total_seconds = VALUES(total_seconds),
            unlocked_levels = VALUES(unlocked_levels), selected_skin = VALUES(selected_skin),
            last_played_at = VALUES(last_played_at), daily_claimed_on = VALUES(daily_claimed_on),
            daily_streak = VALUES(daily_streak)`,
          [
            p.user_id, Number(p.coins || 0), Number(p.diamonds || 0), Number(p.xp || 0),
            Number(p.levels_cleared || 0), Number(p.total_runs || 0), Number(p.total_deaths || 0),
            Number(p.total_seconds || 0), Number(p.unlocked_levels || 1), p.selected_skin || 'pip',
            toMysqlTimestamp(p.last_played_at), toMysqlDate(p.daily_claimed_on), Number(p.daily_streak || 0),
          ],
        );
      }

      for (const r of (snapshot.game_runs || [])) {
        await connection.execute(
          'INSERT IGNORE INTO game_runs (id, user_id, level_index, time_seconds, deaths, is_best, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [r.id, r.user_id, Number(r.level_index), Number(r.time_seconds), Number(r.deaths || 0), r.is_best ? 1 : 0, toMysqlTimestamp(r.created_at)],
        );
      }
      for (const b of (snapshot.level_bests || [])) {
        await connection.execute(
          'INSERT IGNORE INTO level_bests (user_id, level_index, best_run_id, time_seconds, deaths, achieved_at) VALUES (?, ?, ?, ?, ?, ?)',
          [b.user_id, Number(b.level_index), b.best_run_id, Number(b.time_seconds), Number(b.deaths || 0), toMysqlTimestamp(b.achieved_at)],
        );
      }
      for (const s of (snapshot.user_skins || [])) {
        await connection.execute(
          'INSERT IGNORE INTO user_skins (user_id, skin_key, purchased_at) VALUES (?, ?, ?)',
          [s.user_id, s.skin_key, toMysqlTimestamp(s.purchased_at)],
        );
      }
      for (const a of (snapshot.user_achievements || [])) {
        await connection.execute(
          'INSERT IGNORE INTO user_achievements (user_id, achievement_key, earned_at) VALUES (?, ?, ?)',
          [a.user_id, a.achievement_key, toMysqlTimestamp(a.earned_at)],
        );
      }
      for (const m of (snapshot.player_messages || [])) {
        await connection.execute(
          'INSERT IGNORE INTO player_messages (id, to_user_id, from_user_id, subject, body, read_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [m.id, m.to_user_id, m.from_user_id || null, m.subject || null, m.body, toMysqlTimestamp(m.read_at), toMysqlTimestamp(m.created_at)],
        );
      }

      await connection.commit();
      await writeAudit(pool, request, 'backup.restored', 'backup', request.params.backupId);
      return response.json({ data: { restored: true } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Admin backup restore failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Backup restore failed' } });
    } finally {
      connection.release();
    }
  });

  router.delete('/backups/:backupId', async (request, response) => {
    try {
      const [result] = await pool.execute('DELETE FROM data_backups WHERE id = ?', [request.params.backupId]);
      if (!result.affectedRows) {
        return response.status(404).json({ error: { code: 'BACKUP_NOT_FOUND', message: 'Backup was not found' } });
      }
      await writeAudit(pool, request, 'backup.deleted', 'backup', request.params.backupId);
      return response.json({ data: { deleted: true } });
    } catch (error) {
      console.error('Admin backup delete failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Backup could not be deleted' } });
    }
  });

  router.get('/export', async (_request, response) => {
    try {
      const dump = {};
      for (const table of EXPORT_TABLES) {
        const [rows] = await pool.query(`SELECT * FROM \`${table}\``);
        dump[table] = rows;
      }
      response.setHeader('content-type', 'application/json; charset=utf-8');
      response.setHeader('content-disposition', 'attachment; filename="trickstep-export.json"');
      return response.send(JSON.stringify({ exportedAt: new Date().toISOString(), tables: dump }, null, 2));
    } catch (error) {
      console.error('Admin database export failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Export could not be created' } });
    }
  });

  router.get('/export/sql', async (_request, response) => {
    try {
      const lines = [
        '-- Trickstep MySQL Database Dump',
        `-- Exported at: ${new Date().toISOString()}`,
        'SET NAMES utf8mb4;',
        'SET FOREIGN_KEY_CHECKS = 0;',
        '',
      ];

      for (const table of EXPORT_TABLES) {
        const [[createRow]] = await pool.query(`SHOW CREATE TABLE \`${table}\``);
        const createSql = createRow?.['Create Table'] || createRow?.['Create View'];
        lines.push(`-- Table: ${table}`);
        lines.push(`DROP TABLE IF EXISTS \`${table}\`;`);
        if (createSql) lines.push(`${createSql};`);

        const [rows] = await pool.query(`SELECT * FROM \`${table}\``);
        if (rows.length) {
          const cols = Object.keys(rows[0]).map((c) => `\`${c}\``).join(', ');
          for (const row of rows) {
            const vals = Object.values(row).map(sqlLiteral).join(', ');
            lines.push(`INSERT INTO \`${table}\` (${cols}) VALUES (${vals});`);
          }
        }
        lines.push('');
      }

      lines.push('SET FOREIGN_KEY_CHECKS = 1;');
      const sqlText = lines.join('\n');
      response.setHeader('content-type', 'application/sql; charset=utf-8');
      response.setHeader('content-disposition', 'attachment; filename="trickstep-dump.sql"');
      return response.send(sqlText);
    } catch (error) {
      console.error('Admin SQL dump failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'SQL dump could not be created' } });
    }
  });

  router.get('/players/:playerId/messages', async (request, response) => {
    try {
      const [messages] = await pool.execute(
        `SELECT m.id, m.subject, m.body, m.read_at AS read_at,
                m.created_at AS created_date,
                CASE WHEN sender.role_id = 1 THEN 'admin' ELSE 'player' END AS from_role
         FROM player_messages m
         LEFT JOIN users sender ON sender.id = m.from_user_id
         WHERE m.to_user_id = ? ORDER BY m.created_at DESC LIMIT 20`,
        [request.params.playerId],
      );
      return response.json({ data: messages });
    } catch (error) {
      console.error('Admin player messages lookup failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Player messages are unavailable' } });
    }
  });

  return router;
}

async function writeAudit(pool, request, action, targetType, targetId) {
  await pool.execute(
    `INSERT INTO audit_logs (id, actor_user_id, action, target_type, target_id, request_id, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      newId(),
      request.user.id,
      action,
      targetType,
      targetId,
      request.requestId || request.get('x-request-id') || null,
      normalizeIp(request),
    ],
  );
}

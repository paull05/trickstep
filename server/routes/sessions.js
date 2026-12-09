import { Router } from 'express';
import { z } from 'zod';
import { createAuthMiddleware } from '../auth/middleware.js';
import { newId } from '../auth/security.js';

const sessionSchema = z.object({
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime(),
  seconds: z.number().int().min(15).max(86400),
});

export function createSessionsRouter(pool) {
  const router = Router();
  const authenticate = createAuthMiddleware(pool);
  router.use(authenticate);

  router.post('/', async (request, response) => {
    const parsed = sessionSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Session contains invalid fields' } });
    if (Date.parse(parsed.data.endedAt) < Date.parse(parsed.data.startedAt)) {
      return response.status(400).json({ error: { code: 'INVALID_SESSION_RANGE', message: 'Session end must follow session start' } });
    }
    try {
      await pool.execute(
        'INSERT INTO play_sessions (id, user_id, started_at, ended_at, seconds) VALUES (?, ?, ?, ?, ?)',
        [newId(), request.user.id, parsed.data.startedAt.slice(0, 19).replace('T', ' '), parsed.data.endedAt.slice(0, 19).replace('T', ' '), parsed.data.seconds],
      );
      return response.status(201).json({ data: { saved: true } });
    } catch (error) {
      console.error('Play session save failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Session could not be saved' } });
    }
  });

  router.get('/me/summary', async (request, response) => {
    try {
      const [[totals]] = await pool.execute(
        'SELECT COALESCE(SUM(seconds), 0) AS total, COALESCE(AVG(seconds), 0) AS average, COUNT(*) AS count FROM play_sessions WHERE user_id = ?',
        [request.user.id],
      );
      const [sessions] = await pool.execute(
        'SELECT id, started_at, ended_at, seconds, created_at AS created_date FROM play_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT 6',
        [request.user.id],
      );
      return response.json({ data: { total: Number(totals.total), average: Number(totals.average), count: Number(totals.count), sessions } });
    } catch (error) {
      console.error('Play session summary failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Session summary is unavailable' } });
    }
  });

  return router;
}
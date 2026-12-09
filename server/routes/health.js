import { Router } from 'express';

export function createHealthRouter(pool) {
  const router = Router();

  router.get('/live', (_request, response) => {
    response.json({ status: 'ok', service: 'trickstep-api' });
  });

  router.get('/ready', async (_request, response) => {
    try {
      await pool.query('SELECT 1');
      response.json({ status: 'ready', database: 'available' });
    } catch (error) {
      console.error('Database readiness check failed:', error.code || 'unknown error');
      response.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Database is unavailable',
        },
      });
    }
  });

  return router;
}

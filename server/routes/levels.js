import { Router } from 'express';

export function createLevelsRouter(pool) {
  const router = Router();

  router.get('/', async (_request, response) => {
    try {
      const [levels] = await pool.execute(
        'SELECT level_index AS levelIndex, name FROM game_levels ORDER BY level_index ASC',
      );
      response.json({ data: levels });
    } catch (error) {
      console.error('Level catalog query failed:', error.code || 'unknown error');
      response.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Game levels are temporarily unavailable',
        },
      });
    }
  });

  router.get('/:levelIndex', async (request, response) => {
    const levelIndex = Number(request.params.levelIndex);
    if (!Number.isInteger(levelIndex) || levelIndex < 0) {
      return response.status(400).json({
        error: { code: 'INVALID_LEVEL_INDEX', message: 'Level index must be a non-negative integer' },
      });
    }

    try {
      const [levels] = await pool.execute(
        'SELECT level_index AS levelIndex, name FROM game_levels WHERE level_index = ?',
        [levelIndex],
      );
      if (!levels.length) {
        return response.status(404).json({
          error: { code: 'LEVEL_NOT_FOUND', message: 'Level not found' },
        });
      }
      return response.json({ data: levels[0] });
    } catch (error) {
      console.error('Level lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Game level is temporarily unavailable',
        },
      });
    }
  });

  return router;
}

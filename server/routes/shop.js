import { Router } from 'express';
import { createAuthMiddleware } from '../auth/middleware.js';

export function createShopRouter(pool) {
  const router = Router();
  const authenticate = createAuthMiddleware(pool);

  router.use(authenticate);

  router.get('/skins', async (request, response) => {
    try {
      const [skins] = await pool.execute(
        `SELECT s.skin_key AS id, s.coin_price AS coinPrice,
                s.diamond_price AS diamondPrice,
                (us.user_id IS NOT NULL) AS owned,
                (pp.selected_skin = s.skin_key) AS equipped
         FROM skins s
         LEFT JOIN user_skins us ON us.user_id = ? AND us.skin_key = s.skin_key
         JOIN player_progress pp ON pp.user_id = ?
         WHERE s.is_available = 1 ORDER BY s.skin_key`,
        [request.user.id, request.user.id],
      );
      return response.json({ data: skins });
    } catch (error) {
      console.error('Skin catalog lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Shop is temporarily unavailable' },
      });
    }
  });

  router.post('/purchase', async (request, response) => {
    const skinId = typeof request.body?.skinId === 'string' ? request.body.skinId : '';
    if (!/^[a-z0-9_-]{1,60}$/.test(skinId)) {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'A valid skinId is required' },
      });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [progressRows] = await connection.execute(
        'SELECT coins, diamonds FROM player_progress WHERE user_id = ? FOR UPDATE',
        [request.user.id],
      );
      const [skinRows] = await connection.execute(
        'SELECT skin_key, coin_price, diamond_price FROM skins WHERE skin_key = ? AND is_available = 1 LIMIT 1',
        [skinId],
      );
      const [ownedRows] = await connection.execute(
        'SELECT skin_key FROM user_skins WHERE user_id = ? AND skin_key = ? LIMIT 1',
        [request.user.id, skinId],
      );

      if (!progressRows.length || !skinRows.length) {
        await connection.rollback();
        return response.status(404).json({
          error: { code: 'SKIN_NOT_FOUND', message: 'Skin is not available' },
        });
      }
      if (ownedRows.length) {
        await connection.rollback();
        return response.status(409).json({
          error: { code: 'SKIN_ALREADY_OWNED', message: 'Skin is already owned' },
        });
      }

      const skin = skinRows[0];
      const progress = progressRows[0];
      const coins = Number(progress.coins);
      const diamonds = Number(progress.diamonds);
      const coinPrice = Number(skin.coin_price);
      const diamondPrice = Number(skin.diamond_price);
      const isAdmin = request.user.role === 'admin';
      if (!isAdmin && (coins < coinPrice || diamonds < diamondPrice)) {
        await connection.rollback();
        return response.status(409).json({
          error: { code: 'INSUFFICIENT_FUNDS', message: 'Not enough currency to purchase this skin' },
        });
      }

      await connection.execute(
        `UPDATE player_progress SET coins = ?, diamonds = ?, selected_skin = ? WHERE user_id = ?`,
        [isAdmin ? coins : coins - coinPrice, isAdmin ? diamonds : diamonds - diamondPrice, skinId, request.user.id],
      );
      await connection.execute(
        'INSERT INTO user_skins (user_id, skin_key) VALUES (?, ?)',
        [request.user.id, skinId],
      );
      await connection.commit();
      return response.status(201).json({
        data: {
          skinId,
          coins: isAdmin ? coins : coins - coinPrice,
          diamonds: isAdmin ? diamonds : diamonds - diamondPrice,
          equipped: true,
        },
      });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Skin purchase failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Purchase could not be completed' },
      });
    } finally {
      connection.release();
    }
  });

  router.post('/equip', async (request, response) => {
    const skinId = typeof request.body?.skinId === 'string' ? request.body.skinId : '';
    if (!/^[a-z0-9_-]{1,60}$/.test(skinId)) {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'A valid skinId is required' },
      });
    }

    try {
      const [owned] = await pool.execute(
        `SELECT s.skin_key FROM skins s
         LEFT JOIN user_skins us ON us.user_id = ? AND us.skin_key = s.skin_key
         WHERE s.skin_key = ? AND s.is_available = 1
           AND (us.user_id IS NOT NULL OR ? = 'admin') LIMIT 1`,
        [request.user.id, skinId, request.user.role],
      );
      if (!owned.length) {
        return response.status(403).json({
          error: { code: 'SKIN_NOT_OWNED', message: 'Purchase this skin before equipping it' },
        });
      }
      await pool.execute('UPDATE player_progress SET selected_skin = ? WHERE user_id = ?', [skinId, request.user.id]);
      if (request.user.role === 'admin') {
        await pool.execute('INSERT IGNORE INTO user_skins (user_id, skin_key) VALUES (?, ?)', [request.user.id, skinId]);
      }
      return response.json({ data: { skinId, equipped: true } });
    } catch (error) {
      console.error('Skin equip failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Skin could not be equipped' },
      });
    }
  });

  return router;
}
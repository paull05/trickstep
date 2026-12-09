import { Router } from 'express';
import { z } from 'zod';
import { createAuthMiddleware } from '../auth/middleware.js';

const profileSchema = z.object({
  username: z.string().trim().regex(/^[A-Za-z0-9_]{3,16}$/),
});

const avatarSchema = z.object({
  avatarUri: z.string().trim().regex(/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/).max(400000),
});

export function createPlayerRouter(pool) {
  const router = Router();
  const authenticate = createAuthMiddleware(pool);

  router.use(authenticate);

  router.patch('/profile', async (request, response) => {
    const parsed = profileSchema.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Profile contains invalid fields' },
      });
    }

    try {
      await pool.execute(
        'UPDATE player_profiles SET username = ?, display_name = ? WHERE user_id = ?',
        [parsed.data.username, parsed.data.username, request.user.id],
      );
      return response.json({ data: { username: parsed.data.username } });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return response.status(409).json({
          error: { code: 'USERNAME_EXISTS', message: 'This username is already taken' },
        });
      }
      console.error('Player profile update failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Profile could not be updated' },
      });
    }
  });

  router.post('/avatar', async (request, response) => {
    const parsed = avatarSchema.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Please pick a smaller PNG, JPG, GIF, or WebP image (max ~250KB).' },
      });
    }

    try {
      await pool.execute(
        'UPDATE player_profiles SET avatar_uri = ? WHERE user_id = ?',
        [parsed.data.avatarUri, request.user.id],
      );
      return response.json({ data: { avatarUri: parsed.data.avatarUri } });
    } catch (error) {
      console.error('Avatar update failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Profile photo could not be saved' },
      });
    }
  });

  router.post('/daily-reward', async (request, response) => {
    const connection = await pool.getConnection();
    const rewards = [40, 60, 80, 100, 120, 150, 200];
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        'SELECT coins, diamonds, daily_claimed_on, daily_streak FROM player_progress WHERE user_id = ? FOR UPDATE',
        [request.user.id],
      );
      if (!rows.length) {
        await connection.rollback();
        return response.status(404).json({ error: { code: 'PROFILE_NOT_FOUND', message: 'Player progress was not found' } });
      }
      const progress = rows[0];
      const [[dateRow]] = await connection.execute('SELECT UTC_DATE() AS today');
      const today = typeof dateRow.today === 'string'
        ? dateRow.today.slice(0, 10)
        : new Date(dateRow.today).toISOString().slice(0, 10);
      const previousClaim = progress.daily_claimed_on
        ? new Date(progress.daily_claimed_on).toISOString().slice(0, 10)
        : '';
      if (previousClaim === today) {
        await connection.rollback();
        return response.status(409).json({ error: { code: 'ALREADY_CLAIMED', message: 'Daily reward was already claimed' } });
      }
      const yesterdayDate = new Date(`${today}T00:00:00.000Z`);
      yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
      const yesterday = yesterdayDate.toISOString().slice(0, 10);
      const streak = previousClaim === yesterday ? Number(progress.daily_streak) + 1 : 1;
      const dayIndex = (streak - 1) % rewards.length;
      const streakBonus = Math.min(150, Math.max(0, streak - 1) * 15);
      const coinReward = rewards[dayIndex] + streakBonus;
      const diamondReward = dayIndex === rewards.length - 1 ? 5 : 0;
      await connection.execute(
        `UPDATE player_progress SET coins = coins + ?, diamonds = diamonds + ?,
         daily_claimed_on = ?, daily_streak = ? WHERE user_id = ?`,
        [coinReward, diamondReward, today, streak, request.user.id],
      );
      await connection.commit();
      return response.json({ data: { claimed: true, today, streak, coinsEarned: coinReward, diamondsEarned: diamondReward } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Daily reward claim failed:', error.code || 'unknown error');
      return response.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'Daily reward is temporarily unavailable' } });
    } finally {
      connection.release();
    }
  });

  return router;
}

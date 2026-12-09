import { Router } from 'express';
import { z } from 'zod';
import { createAuthMiddleware } from '../auth/middleware.js';
import { newId } from '../auth/security.js';
import { config } from '../config.js';

const messageSchema = z.object({
  body: z.string().trim().min(1).max(1000),
  subject: z.string().trim().max(200).optional().default(''),
  toUserId: z.string().uuid().optional(),
});

export function createMessagesRouter(pool) {
  const router = Router();
  const authenticate = createAuthMiddleware(pool);

  router.use(authenticate);

  router.get('/', async (request, response) => {
    try {
      const [messages] = await pool.execute(
        `SELECT m.id, m.to_user_id AS toUserId, m.from_user_id AS fromUserId,
                m.subject, m.body, m.read_at AS read_at, m.created_at AS created_date,
                CASE WHEN sender.role_id = 1 THEN 'admin' ELSE 'player' END AS from_role,
                COALESCE(sender_profile.display_name, sender.email, 'Admin') AS from_name
         FROM player_messages m
         LEFT JOIN users sender ON sender.id = m.from_user_id
         LEFT JOIN player_profiles sender_profile ON sender_profile.user_id = sender.id
         WHERE m.to_user_id = ? OR m.from_user_id = ?
         ORDER BY m.created_at ASC LIMIT 100`,
        [request.user.id, request.user.id],
      );
      return response.json({ data: messages });
    } catch (error) {
      console.error('Message inbox lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Messages are temporarily unavailable' },
      });
    }
  });

  router.get('/unread-count', async (request, response) => {
    try {
      const [rows] = await pool.execute(
        'SELECT COUNT(*) AS count FROM player_messages WHERE to_user_id = ? AND read_at IS NULL',
        [request.user.id],
      );
      return response.json({ data: { count: Number(rows[0]?.count || 0) } });
    } catch (error) {
      console.error('Unread message count failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Messages are temporarily unavailable' },
      });
    }
  });

  router.post('/', async (request, response) => {
    const parsed = messageSchema.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Message contains invalid fields' },
      });
    }
    const { body, subject, toUserId } = parsed.data;
    let recipientId = toUserId;

    try {
      if (request.user.role === 'admin') {
        if (!recipientId) {
          return response.status(400).json({
            error: { code: 'RECIPIENT_REQUIRED', message: 'A player recipient is required' },
          });
        }
        const [players] = await pool.execute(
          'SELECT id FROM users WHERE id = ? AND role_id = 2 LIMIT 1',
          [recipientId],
        );
        if (!players.length) {
          return response.status(404).json({
            error: { code: 'PLAYER_NOT_FOUND', message: 'Player was not found' },
          });
        }
      } else {
        const adminEmails = config.adminEmails;
        let admins = [];
        if (adminEmails.length) {
          [admins] = await pool.execute(
            'SELECT id FROM users WHERE role_id = 1 AND email IN (' + adminEmails.map(() => '?').join(',') + ') LIMIT 1',
            adminEmails,
          );
        }
        if (!admins.length) {
          [admins] = await pool.execute('SELECT id FROM users WHERE role_id = 1 ORDER BY created_at ASC LIMIT 1');
        }
        if (!admins.length) {
          return response.status(503).json({
            error: { code: 'ADMIN_RECIPIENT_NOT_FOUND', message: 'Messages are temporarily unavailable' },
          });
        }
        recipientId = admins[0].id;
      }

      const id = newId();
      await pool.execute(
        'INSERT INTO player_messages (id, to_user_id, from_user_id, subject, body) VALUES (?, ?, ?, ?, ?)',
        [id, recipientId, request.user.id, subject || null, body],
      );
      return response.status(201).json({ data: { id } });
    } catch (error) {
      console.error('Message send failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Message could not be sent' },
      });
    }
  });

  router.post('/:messageId/read', async (request, response) => {
    try {
      const [result] = await pool.execute(
        'UPDATE player_messages SET read_at = UTC_TIMESTAMP() WHERE id = ? AND to_user_id = ? AND read_at IS NULL',
        [request.params.messageId, request.user.id],
      );
      return response.json({ data: { updated: result.affectedRows > 0 } });
    } catch (error) {
      console.error('Message read update failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Message could not be updated' },
      });
    }
  });

  return router;
}
import { WebSocketServer } from 'ws';
import { hashValue } from '../auth/security.js';
import { SESSION_COOKIE } from '../auth/middleware.js';

const clients = new Set();

function parseCookies(header = '') {
  const map = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      map[key] = decodeURIComponent(val);
    }
  }
  return map;
}

export function attachWebSocketServer(httpServer, pool) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', async (socket, request) => {
    const meta = { socket, role: 'guest', userId: null };
    try {
      const cookies = parseCookies(request.headers.cookie || '');
      const token = cookies[SESSION_COOKIE];
      if (token && pool) {
        const [rows] = await pool.execute(
          `SELECT s.user_id, r.role_key
           FROM auth_sessions s
           JOIN users u ON u.id = s.user_id
           JOIN roles r ON r.id = u.role_id
           WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP()
           LIMIT 1`,
          [hashValue(token)],
        );
        if (rows.length) {
          meta.userId = rows[0].user_id;
          meta.role = rows[0].role_key;
        }
      }
    } catch {
      // Fall back to guest socket when session lookup fails.
    }

    clients.add(meta);
    broadcastOnlineCount();

    socket.on('close', () => {
      clients.delete(meta);
      broadcastOnlineCount();
    });

    socket.on('error', () => {
      clients.delete(meta);
    });
  });

  return wss;
}

export function getOnlineCount() {
  return clients.size;
}

export function broadcastOnlineCount() {
  broadcastEvent('online_count', { online: clients.size });
}

export function broadcastEvent(type, payload, { adminOnly = false } = {}) {
  if (!clients.size) return;
  const frame = JSON.stringify({ type, payload, ts: new Date().toISOString() });
  for (const client of clients) {
    if (adminOnly && client.role !== 'admin') continue;
    if (client.socket.readyState === 1) {
      client.socket.send(frame);
    }
  }
}

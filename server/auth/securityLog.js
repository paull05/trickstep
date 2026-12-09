import { newId } from './security.js';
import { broadcastEvent } from '../realtime/wsHub.js';

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const LOCKOUT_MS = 5 * 60 * 1000;
const failedTracker = new Map();

export function normalizeIp(request) {
  const forwarded = request.headers?.['x-forwarded-for'];
  const raw = (typeof forwarded === 'string' ? forwarded.split(',')[0] : request.ip || request.socket?.remoteAddress || '')
    .trim();
  if (!raw) return 'unknown';
  if (raw === '::1') return '127.0.0.1';
  if (raw.startsWith('::ffff:')) return raw.slice(7);
  return raw.slice(0, 45);
}

export function getBruteForceStatus(ip, email) {
  const key = `${ip}|${String(email || '').toLowerCase()}`;
  const now = Date.now();
  const entry = failedTracker.get(key);
  if (!entry) return { blocked: false, retryAfterSeconds: 0 };
  if (entry.blockedUntil && entry.blockedUntil > now) {
    return { blocked: true, retryAfterSeconds: Math.ceil((entry.blockedUntil - now) / 1000) };
  }
  if (now - entry.firstAt > WINDOW_MS) {
    failedTracker.delete(key);
    return { blocked: false, retryAfterSeconds: 0 };
  }
  return { blocked: false, retryAfterSeconds: 0 };
}

export function recordFailedLogin(ip, email) {
  const key = `${ip}|${String(email || '').toLowerCase()}`;
  const now = Date.now();
  const existing = failedTracker.get(key);
  if (!existing || now - existing.firstAt > WINDOW_MS) {
    failedTracker.set(key, { count: 1, firstAt: now, blockedUntil: 0 });
    return { count: 1, locked: false };
  }
  existing.count += 1;
  if (existing.count >= MAX_FAILED_ATTEMPTS) {
    existing.blockedUntil = now + LOCKOUT_MS;
    return { count: existing.count, locked: true };
  }
  return { count: existing.count, locked: false };
}

export function clearFailedLogins(ip, email) {
  failedTracker.delete(`${ip}|${String(email || '').toLowerCase()}`);
}

export async function recordAccessEvent(pool, request, {
  userId = null,
  email = null,
  playerName = null,
  roleKey = null,
  authMethod = 'password',
  outcome = 'failed',
  statusCode = null,
  detail = null,
} = {}) {
  const ip = normalizeIp(request);
  const userAgent = String(request.get?.('user-agent') || request.headers?.['user-agent'] || '').slice(0, 255) || null;
  const origin = String(request.get?.('origin') || request.get?.('referer') || '').slice(0, 255) || null;
  const requestMethod = String(request.method || 'POST').slice(0, 12);
  const requestPath = String((request.originalUrl || request.url || '').split('?')[0]).slice(0, 160) || null;
  const latencyMs = request.startedAt ? Math.max(0, Date.now() - request.startedAt) : null;
  const protocol = String(request.protocol || 'http').slice(0, 16);
  const event = outcome === 'success' ? 'sign_in' : outcome === 'pending_verification' ? 'sign_up' : 'failed_attempt';

  const id = newId();
  broadcastEvent('access_log', {
    id,
    user_id: userId,
    email,
    player_name: playerName,
    role: roleKey,
    auth_method: authMethod,
    outcome,
    event,
    ip_address: ip,
    device: userAgent,
    origin,
    request_method: requestMethod,
    request_path: requestPath,
    status_code: statusCode,
    latency_ms: latencyMs,
    protocol,
    detail,
    created_date: new Date().toISOString(),
  }, { adminOnly: true });

  if (!pool?.logSecurityEvents) return;

  try {
    await pool.execute(
      `INSERT INTO login_records (
        id, user_id, email, player_name, role_key, auth_method,
        ip_address, user_agent, request_method, request_path, status_code,
        latency_ms, origin, protocol, outcome, detail
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, userId, email ? String(email).slice(0, 190) : null,
        playerName ? String(playerName).slice(0, 80) : null,
        roleKey ? String(roleKey).slice(0, 30) : null,
        authMethod ? String(authMethod).slice(0, 30) : null,
        ip, userAgent, requestMethod, requestPath, statusCode,
        latencyMs, origin, protocol, String(outcome).slice(0, 20),
        detail ? String(detail).slice(0, 255) : null,
      ],
    );
  } catch {
    // Never fail an auth or security response if logging fails.
  }
}

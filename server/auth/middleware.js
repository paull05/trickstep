import { hashValue } from './security.js';
import { recordAccessEvent } from './securityLog.js';

export const SESSION_COOKIE = 'trickstep_session';

export function createAuthMiddleware(pool) {
  return async function authenticate(request, response, next) {
    const token = request.cookies?.[SESSION_COOKIE];
    if (!token) {
      if (pool?.logSecurityEvents && (request.originalUrl || '').startsWith('/api/admin')) {
        await recordAccessEvent(pool, request, {
          authMethod: 'session',
          outcome: 'failed',
          statusCode: 401,
          detail: 'Unauthenticated request to admin route',
        });
      }
      return response.status(401).json({
        error: { code: 'AUTH_REQUIRED', message: 'Authentication required' },
      });
    }

    try {
      const [sessions] = await pool.execute(
        `SELECT s.id AS session_id, s.user_id, s.expires_at, u.email, u.role_id,
                u.two_factor_enabled, u.totp_enabled, r.role_key,
                pp.username, pp.display_name, pp.avatar_uri
         FROM auth_sessions s
         JOIN users u ON u.id = s.user_id
         JOIN roles r ON r.id = u.role_id
         LEFT JOIN player_profiles pp ON pp.user_id = u.id
         WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP()
         LIMIT 1`,
        [hashValue(token)],
      );

      if (!sessions.length) {
        response.clearCookie(SESSION_COOKIE);
        if (pool?.logSecurityEvents && (request.originalUrl || '').startsWith('/api/admin')) {
          await recordAccessEvent(pool, request, {
            authMethod: 'session',
            outcome: 'failed',
            statusCode: 401,
            detail: 'Expired or forged session cookie on admin route',
          });
        }
        return response.status(401).json({
          error: { code: 'SESSION_INVALID', message: 'Session is invalid or expired' },
        });
      }

      const sessionUser = sessions[0];
      request.user = {
        id: sessionUser.user_id,
        email: sessionUser.email,
        role: sessionUser.role_key,
        username: sessionUser.username,
        displayName: sessionUser.display_name,
        avatarUri: sessionUser.avatar_uri,
        twoFactorEnabled: Boolean(sessionUser.two_factor_enabled),
        totpEnabled: Boolean(sessionUser.totp_enabled),
        sessionId: sessionUser.session_id || null,
      };
      request.authPool = pool;
      return next();
    } catch (error) {
      console.error('Session lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Authentication is temporarily unavailable' },
      });
    }
  };
}

export function requireRole(role) {
  return async function roleMiddleware(request, response, next) {
    if (request.user?.role !== role) {
      if (request.authPool?.logSecurityEvents) {
        await recordAccessEvent(request.authPool, request, {
          userId: request.user?.id || null,
          email: request.user?.email || null,
          playerName: request.user?.username || null,
          roleKey: request.user?.role || 'user',
          authMethod: 'session',
          outcome: 'failed',
          statusCode: 403,
          detail: `Unauthorized ${role} route attempt by ${request.user?.email || 'unknown'}`,
        });
      }
      return response.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Administrator access required' },
      });
    }
    return next();
  };
}

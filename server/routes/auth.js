import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { createOpaqueToken, createVerificationCode, hashValue, newId } from '../auth/security.js';
import { SESSION_COOKIE, createAuthMiddleware } from '../auth/middleware.js';
import {
  clearFailedLogins,
  getBruteForceStatus,
  normalizeIp,
  recordAccessEvent,
  recordFailedLogin,
} from '../auth/securityLog.js';
import {
  buildOtpAuthUri,
  generateBase32Secret,
  generateRecoveryCodes,
  normalizeRecoveryCode,
  verifyTotpCode,
} from '../auth/totp.js';
import { config } from '../config.js';

const SESSION_DAYS = 7;
const GOOGLE_STATE_COOKIE = 'trickstep_google_state';
const GOOGLE_STATE_TTL_MS = 15 * 60 * 1000;
const MAX_GOOGLE_STATES = 5;
const MFA_PENDING_COOKIE = 'trickstep_mfa_pending';
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

const registerSchema = z.object({
  email: z.string().trim().email().max(190).transform((value) => value.toLowerCase()),
  username: z.string().trim().regex(/^[A-Za-z0-9_]{3,16}$/),
  password: z.string().min(8).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(190).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

const verificationSchema = z.object({
  email: z.string().trim().email().max(190).transform((value) => value.toLowerCase()),
  code: z.string().trim().min(6).max(20),
});

const forgotSchema = z.object({
  email: z.string().trim().email().max(190).transform((value) => value.toLowerCase()),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(16).max(200),
  newPassword: z.string().min(8).max(72),
});

const twoFactorSchema = z.object({
  enabled: z.boolean(),
});

const totpEnableSchema = z.object({
  secret: z.string().trim().min(16).max(64),
  code: z.string().regex(/^\d{6}$/),
});

const totpDisableSchema = z.object({
  code: z.string().trim().min(6).max(20),
});

function validationError(error) {
  return {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Request contains invalid fields',
      fields: error.issues.map((issue) => issue.path.join('.')),
    },
  };
}

function isSecureRequest(request) {
  const forwardedProto = String(request?.headers?.['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return Boolean(request?.secure || forwardedProto === 'https');
}

function clearCookieOptions(request) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && isSecureRequest(request),
    path: '/',
  };
}

function cookieOptions(request) {
  return {
    ...clearCookieOptions(request),
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  };
}

function stripPort(hostHeader) {
  if (!hostHeader) return '';
  if (hostHeader.startsWith('[')) {
    const end = hostHeader.indexOf(']');
    return end === -1 ? hostHeader.toLowerCase() : hostHeader.slice(0, end + 1).toLowerCase();
  }
  return hostHeader.split(':')[0].toLowerCase();
}

function isLoopbackHost(hostname) {
  return LOOPBACK_HOSTS.has(String(hostname || '').toLowerCase());
}

function parseGoogleStates(rawValue) {
  if (typeof rawValue !== 'string' || !rawValue) return [];
  return rawValue
    .split('.')
    .map((entry) => entry.trim())
    .filter((entry) => /^[A-Za-z0-9_-]{16,128}$/.test(entry));
}

function safeTokenEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  const leftBuf = Buffer.from(left);
  const rightBuf = Buffer.from(right);
  if (leftBuf.length !== rightBuf.length) return false;
  return timingSafeEqual(leftBuf, rightBuf);
}

function prefersHtmlNavigation(request) {
  const accept = String(request?.headers?.accept || '').toLowerCase();
  return accept.includes('text/html');
}

function sendOAuthError(request, response, statusCode, code, message, uiErrorCode = 'failed') {
  if (prefersHtmlNavigation(request)) {
    const params = new URLSearchParams({ oauthError: uiErrorCode });
    return response.redirect(`/login?${params.toString()}`);
  }
  return response.status(statusCode).json({
    error: { code, message },
  });
}

function sessionMeta(request) {
  return {
    ip: normalizeIp(request),
    userAgent: String(request.get?.('user-agent') || request.headers?.['user-agent'] || '').slice(0, 255) || null,
  };
}

function parseRecoveryList(json) {
  if (!json) return [];
  try {
    const parsed = typeof json === 'string' ? JSON.parse(json) : json;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function createAuthRouter(pool) {
  const router = Router();
  const authMiddleware = createAuthMiddleware(pool);
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: async (request, response) => {
      await recordAccessEvent(pool, request, {
        email: typeof request.body?.email === 'string' ? request.body.email.slice(0, 190) : null,
        authMethod: 'password',
        outcome: 'failed',
        statusCode: 429,
        detail: 'Auth rate limit exceeded (potential brute-force attack)',
      });
      return response.status(429).json({
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Please wait a few minutes.' },
      });
    },
  });

  router.use(authLimiter);

  router.get('/providers', (_request, response) => {
    return response.json({
      data: {
        google: Boolean(config.google.clientId && config.google.clientSecret),
      },
    });
  });

  router.post('/resend-verification', async (request, response) => {
    const parsed = forgotSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { email } = parsed.data;
    try {
      const [users] = await pool.execute(
        'SELECT id, email_verified_at FROM users WHERE email = ? LIMIT 1',
        [email],
      );
      if (!users.length || users[0].email_verified_at) {
        return response.status(404).json({
          error: { code: 'NO_PENDING_VERIFICATION', message: 'No unverified account found for this email' },
        });
      }
      const code = createVerificationCode();
      await pool.execute(
        'INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE))',
        [newId(), users[0].id, hashValue(code)],
      );
      const body = { data: { sent: true, message: 'A new verification code was generated' } };
      if (process.env.NODE_ENV !== 'production') body.data.developmentCode = code;
      return response.json(body);
    } catch (error) {
      console.error('Resend verification failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Verification resend is temporarily unavailable' },
      });
    }
  });

  router.post('/register', async (request, response) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json(validationError(parsed.error));
    }

    const { email, username, password } = parsed.data;
    const isAdmin = config.adminEmails.includes(email);
    const roleId = isAdmin ? 1 : 2;
    const roleKey = isAdmin ? 'admin' : 'user';
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const [existingEmail] = await connection.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
      if (existingEmail.length) {
        await connection.rollback();
        return response.status(409).json({
          error: { code: 'EMAIL_EXISTS', message: 'An account already exists for this email' },
        });
      }

      const [existingUsername] = await connection.execute(
        'SELECT user_id FROM player_profiles WHERE username = ? LIMIT 1',
        [username],
      );
      if (existingUsername.length) {
        await connection.rollback();
        return response.status(409).json({
          error: { code: 'USERNAME_EXISTS', message: 'This username is already taken' },
        });
      }

      const userId = newId();
      const passwordHash = await bcrypt.hash(password, 12);
      const code = createVerificationCode();

      await connection.execute(
        'INSERT INTO users (id, email, password_hash, role_id) VALUES (?, ?, ?, ?)',
        [userId, email, passwordHash, roleId],
      );
      await connection.execute(
        'INSERT INTO player_profiles (user_id, username, display_name) VALUES (?, ?, ?)',
        [userId, username, username],
      );
      await connection.execute(
        'INSERT INTO player_progress (user_id) VALUES (?)',
        [userId],
      );
      await connection.execute(
        'INSERT IGNORE INTO user_skins (user_id, skin_key) VALUES (?, ?)',
        [userId, 'pip'],
      );
      await connection.execute(
        'INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE))',
        [newId(), userId, hashValue(code)],
      );
      await connection.commit();

      await recordAccessEvent(pool, request, {
        userId,
        email,
        playerName: username,
        roleKey,
        authMethod: 'signup',
        outcome: 'pending_verification',
        statusCode: 201,
        detail: `New runner registration (${username})`,
      });

      const body = {
        data: {
          email,
          verificationRequired: true,
          message: 'Account created; email verification is required',
        },
      };
      if (process.env.NODE_ENV !== 'production') body.data.developmentCode = code;
      return response.status(201).json(body);
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Registration failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Registration is temporarily unavailable' },
      });
    } finally {
      connection.release();
    }
  });

  router.post('/verify-email', async (request, response) => {
    const parsed = verificationSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { email, code } = parsed.data;
    const connection = await pool.getConnection();
    const { ip, userAgent } = sessionMeta(request);
    try {
      await connection.beginTransaction();
      const [tokens] = await connection.execute(
        `SELECT evt.id AS token_id, evt.user_id, r.role_key, pp.username
         FROM email_verification_tokens evt
         JOIN users u ON u.id = evt.user_id
         JOIN roles r ON r.id = u.role_id
         LEFT JOIN player_profiles pp ON pp.user_id = u.id
         WHERE u.email = ? AND evt.token_hash = ? AND evt.consumed_at IS NULL
           AND evt.expires_at > UTC_TIMESTAMP()
         ORDER BY evt.created_at DESC LIMIT 1`,
        [email, hashValue(code)],
      );
      if (!tokens.length) {
        await connection.rollback();
        await recordAccessEvent(pool, request, {
          email,
          authMethod: 'signup',
          outcome: 'failed',
          statusCode: 400,
          detail: 'Invalid or expired email verification code',
        });
        return response.status(400).json({
          error: { code: 'INVALID_OR_EXPIRED_CODE', message: 'Verification code is invalid or expired' },
        });
      }

      const token = tokens[0];
      await connection.execute(
        'UPDATE email_verification_tokens SET consumed_at = UTC_TIMESTAMP() WHERE id = ?',
        [token.token_id],
      );
      await connection.execute(
        'UPDATE users SET email_verified_at = UTC_TIMESTAMP() WHERE id = ?',
        [token.user_id],
      );

      const sessionToken = createOpaqueToken();
      const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
      await connection.execute(
        'INSERT INTO auth_sessions (id, user_id, token_hash, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
        [newId(), token.user_id, hashValue(sessionToken), ip, userAgent, expiresAt],
      );
      await connection.commit();

      await recordAccessEvent(pool, request, {
        userId: token.user_id,
        email,
        playerName: token.username,
        roleKey: token.role_key || 'user',
        authMethod: 'password_2fa',
        outcome: 'success',
        statusCode: 200,
        detail: 'Account verified and signed in',
      });

      response.cookie(SESSION_COOKIE, sessionToken, cookieOptions(request));
      return response.json({ data: { verified: true, message: 'Email verified and signed in' } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Email verification failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Verification is temporarily unavailable' },
      });
    } finally {
      connection.release();
    }
  });

  router.post('/login', async (request, response) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { email, password } = parsed.data;
    const { ip, userAgent } = sessionMeta(request);
    const lockStatus = getBruteForceStatus(ip, email);
    if (lockStatus.blocked) {
      await recordAccessEvent(pool, request, {
        email,
        authMethod: 'password',
        outcome: 'failed',
        statusCode: 429,
        detail: `Brute-force cooldown active (${lockStatus.retryAfterSeconds}s remaining)`,
      });
      return response.status(429).json({
        error: {
          code: 'TOO_MANY_ATTEMPTS',
          message: `Too many failed sign-in attempts. Try again in ${lockStatus.retryAfterSeconds}s.`,
        },
      });
    }

    try {
      const [users] = await pool.execute(
        `SELECT u.id, u.password_hash, u.email_verified_at, u.two_factor_enabled, u.totp_enabled,
                r.role_key, pp.username, pp.display_name
         FROM users u JOIN roles r ON r.id = u.role_id
         LEFT JOIN player_profiles pp ON pp.user_id = u.id
         WHERE u.email = ? LIMIT 1`,
        [email],
      );

      const user = users[0];
      const passwordMatches = user ? await bcrypt.compare(password, user.password_hash || '') : false;
      if (!user || !passwordMatches) {
        const state = recordFailedLogin(ip, email);
        await recordAccessEvent(pool, request, {
          userId: user?.id || null,
          email,
          playerName: user?.username || null,
          roleKey: user?.role_key || null,
          authMethod: 'password',
          outcome: 'failed',
          statusCode: 401,
          detail: state.locked
            ? 'Multiple failed passwords — account temporarily locked for this IP'
            : `Failed password attempt (${state.count}/5)`,
        });
        return response.status(401).json({
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        });
      }
      if (!user.email_verified_at) {
        await recordAccessEvent(pool, request, {
          userId: user.id,
          email,
          playerName: user.username,
          roleKey: user.role_key,
          authMethod: 'password',
          outcome: 'failed',
          statusCode: 403,
          detail: 'Blocked sign-in: email address is not verified',
        });
        return response.status(403).json({
          error: { code: 'EMAIL_NOT_VERIFIED', message: 'Email verification is required' },
        });
      }

      clearFailedLogins(ip, email);

      if (user.totp_enabled || user.two_factor_enabled) {
        const pendingToken = createOpaqueToken();
        await pool.execute(
          'INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE))',
          [newId(), user.id, hashValue(pendingToken)],
        );
        response.cookie(MFA_PENDING_COOKIE, pendingToken, { ...cookieOptions(request), maxAge: 10 * 60 * 1000 });

        const body = {
          data: {
            twoFactorRequired: true,
            mfaMethod: user.totp_enabled ? 'totp' : 'code',
            email,
            message: user.totp_enabled
              ? 'Enter the 6-digit code from your Authenticator app or a recovery code'
              : 'Enter your 6-digit verification code to complete sign-in',
          },
        };
        if (!user.totp_enabled) {
          const code = createVerificationCode();
          await pool.execute(
            'INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE))',
            [newId(), user.id, hashValue(code)],
          );
          if (process.env.NODE_ENV !== 'production') body.data.developmentCode = code;
        }
        return response.json(body);
      }

      const sessionToken = createOpaqueToken();
      const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
      await pool.execute(
        'INSERT INTO auth_sessions (id, user_id, token_hash, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
        [newId(), user.id, hashValue(sessionToken), ip, userAgent, expiresAt],
      );

      await recordAccessEvent(pool, request, {
        userId: user.id,
        email,
        playerName: user.username,
        roleKey: user.role_key,
        authMethod: 'password',
        outcome: 'success',
        statusCode: 200,
        detail: `Signed in as ${user.username || email}`,
      });

      response.cookie(SESSION_COOKIE, sessionToken, cookieOptions(request));
      return response.json({
        data: {
          user: {
            id: user.id,
            email,
            role: user.role_key,
            username: user.username,
            displayName: user.display_name,
          },
        },
      });
    } catch (error) {
      console.error('Login failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Login is temporarily unavailable' },
      });
    }
  });

  router.post('/verify-2fa', async (request, response) => {
    const parsed = verificationSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { email, code } = parsed.data;
    const pendingCookie = request.cookies?.[MFA_PENDING_COOKIE];
    const { ip, userAgent } = sessionMeta(request);
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Require a valid short-lived MFA pending challenge cookie issued after password/Google step 1
      if (!pendingCookie) {
        await connection.rollback();
        return response.status(401).json({
          error: { code: 'MFA_SESSION_EXPIRED', message: 'Your sign-in challenge expired. Please sign in again.' },
        });
      }

      const [pendingRows] = await connection.execute(
        `SELECT evt.id AS pending_id, u.id AS user_id, u.totp_secret, u.totp_enabled, u.two_factor_enabled,
                u.recovery_codes_json, r.role_key, pp.username, pp.display_name, u.auth_provider
         FROM email_verification_tokens evt
         JOIN users u ON u.id = evt.user_id
         JOIN roles r ON r.id = u.role_id
         LEFT JOIN player_profiles pp ON pp.user_id = u.id
         WHERE u.email = ? AND evt.token_hash = ? AND evt.consumed_at IS NULL
           AND evt.expires_at > UTC_TIMESTAMP()
         LIMIT 1`,
        [email, hashValue(pendingCookie)],
      );

      if (!pendingRows.length) {
        await connection.rollback();
        return response.status(401).json({
          error: { code: 'MFA_SESSION_EXPIRED', message: 'Your sign-in challenge expired. Please sign in again.' },
        });
      }

      const user = pendingRows[0];
      let verified = false;
      let consumedTokenId = null;
      let usedRecovery = false;

      if (user.totp_enabled && user.totp_secret && /^\d{6}$/.test(code)) {
        verified = verifyTotpCode(user.totp_secret, code);
      }

      if (!verified && user.two_factor_enabled && /^\d{6}$/.test(code)) {
        const [codeRows] = await connection.execute(
          `SELECT id FROM email_verification_tokens
           WHERE user_id = ? AND token_hash = ? AND consumed_at IS NULL AND expires_at > UTC_TIMESTAMP()
           ORDER BY created_at DESC LIMIT 1`,
          [user.user_id, hashValue(code)],
        );
        if (codeRows.length) {
          verified = true;
          consumedTokenId = codeRows[0].id;
        }
      }

      if (!verified) {
        const normRecovery = normalizeRecoveryCode(code);
        if (normRecovery) {
          const hashes = parseRecoveryList(user.recovery_codes_json);
          const targetHash = hashValue(normRecovery);
          const idx = hashes.indexOf(targetHash);
          if (idx !== -1) {
            verified = true;
            usedRecovery = true;
            hashes.splice(idx, 1);
            await connection.execute(
              'UPDATE users SET recovery_codes_json = ? WHERE id = ?',
              [JSON.stringify(hashes), user.user_id],
            );
          }
        }
      }

      if (!verified) {
        await connection.rollback();
        await recordAccessEvent(pool, request, {
          userId: user.user_id,
          email,
          playerName: user.username,
          roleKey: user.role_key,
          authMethod: user.auth_provider === 'google' ? 'google_2fa' : 'password_2fa',
          outcome: 'failed',
          statusCode: 400,
          detail: 'Invalid 2-step / authenticator code',
        });
        return response.status(400).json({
          error: { code: 'INVALID_OR_EXPIRED_CODE', message: 'Verification code is invalid or expired' },
        });
      }

      await connection.execute(
        'UPDATE email_verification_tokens SET consumed_at = UTC_TIMESTAMP() WHERE id = ?',
        [user.pending_id],
      );
      if (consumedTokenId) {
        await connection.execute(
          'UPDATE email_verification_tokens SET consumed_at = UTC_TIMESTAMP() WHERE id = ?',
          [consumedTokenId],
        );
      }

      const sessionToken = createOpaqueToken();
      const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
      await connection.execute(
        'INSERT INTO auth_sessions (id, user_id, token_hash, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
        [newId(), user.user_id, hashValue(sessionToken), ip, userAgent, expiresAt],
      );
      await connection.commit();

      await recordAccessEvent(pool, request, {
        userId: user.user_id,
        email,
        playerName: user.username,
        roleKey: user.role_key || 'user',
        authMethod: user.auth_provider === 'google' ? 'google_2fa' : 'password_2fa',
        outcome: 'success',
        statusCode: 200,
        detail: usedRecovery
          ? `Signed in with backup recovery code (${user.username || email})`
          : `Signed in with 2FA (${user.username || email})`,
      });

      response.clearCookie(MFA_PENDING_COOKIE, clearCookieOptions(request));
      response.cookie(SESSION_COOKIE, sessionToken, cookieOptions(request));
      return response.json({
        data: {
          user: {
            id: user.user_id,
            email,
            role: user.role_key || 'user',
            username: user.username,
            displayName: user.display_name,
          },
        },
      });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('2FA verification failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Verification is temporarily unavailable' },
      });
    } finally {
      connection.release();
    }
  });

  router.post('/forgot-password', async (request, response) => {
    const parsed = forgotSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { email } = parsed.data;
    try {
      const [users] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
      let developmentResetToken;
      if (users.length) {
        const rawToken = createOpaqueToken();
        await pool.execute(
          'INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))',
          [newId(), users[0].id, hashValue(rawToken)],
        );
        if (process.env.NODE_ENV !== 'production') {
          developmentResetToken = rawToken;
        }
      }
      return response.json({
        data: {
          sent: true,
          ...(developmentResetToken ? { developmentResetToken } : {}),
        },
      });
    } catch (error) {
      console.error('Forgot password request failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Password reset is temporarily unavailable' },
      });
    }
  });

  router.post('/reset-password', async (request, response) => {
    const parsed = resetPasswordSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { token, newPassword } = parsed.data;
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        `SELECT prt.id AS token_id, prt.user_id, u.email
         FROM password_reset_tokens prt
         JOIN users u ON u.id = prt.user_id
         WHERE prt.token_hash = ? AND prt.consumed_at IS NULL AND prt.expires_at > UTC_TIMESTAMP()
         LIMIT 1`,
        [hashValue(token)],
      );
      if (!rows.length) {
        await connection.rollback();
        return response.status(400).json({
          error: { code: 'INVALID_RESET_TOKEN', message: 'This password reset link is invalid or expired' },
        });
      }

      const passwordHash = await bcrypt.hash(newPassword, 12);
      await connection.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, rows[0].user_id]);
      await connection.execute('UPDATE password_reset_tokens SET consumed_at = UTC_TIMESTAMP() WHERE id = ?', [rows[0].token_id]);
      await connection.execute('UPDATE auth_sessions SET revoked_at = UTC_TIMESTAMP() WHERE user_id = ? AND revoked_at IS NULL', [rows[0].user_id]);
      await connection.commit();

      return response.json({ data: { reset: true } });
    } catch (error) {
      await connection.rollback().catch(() => {});
      console.error('Reset password failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Password could not be reset' },
      });
    } finally {
      connection.release();
    }
  });

  router.get('/2fa', authMiddleware, async (request, response) => {
    try {
      const [rows] = await pool.execute(
        'SELECT two_factor_enabled, totp_enabled, recovery_codes_json FROM users WHERE id = ? LIMIT 1',
        [request.user.id],
      );
      const row = rows[0] || {};
      return response.json({
        data: {
          enabled: Boolean(row.two_factor_enabled),
          totpEnabled: Boolean(row.totp_enabled),
          recoveryCount: parseRecoveryList(row.recovery_codes_json).length,
        },
      });
    } catch (error) {
      console.error('2FA status lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Two-step status is unavailable' },
      });
    }
  });

  router.post('/2fa', authMiddleware, async (request, response) => {
    const parsed = twoFactorSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    try {
      await pool.execute(
        'UPDATE users SET two_factor_enabled = ? WHERE id = ?',
        [parsed.data.enabled ? 1 : 0, request.user.id],
      );
      return response.json({ data: { enabled: parsed.data.enabled } });
    } catch (error) {
      console.error('2FA toggle failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Two-step setting could not be updated' },
      });
    }
  });

  router.post('/totp/setup', authMiddleware, async (request, response) => {
    const secret = generateBase32Secret(20);
    const otpauthUri = buildOtpAuthUri({ email: request.user.email, secret });
    return response.json({ data: { secret, otpauthUri } });
  });

  router.post('/totp/enable', authMiddleware, async (request, response) => {
    const parsed = totpEnableSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { secret, code } = parsed.data;
    if (!verifyTotpCode(secret, code)) {
      return response.status(400).json({
        error: { code: 'INVALID_TOTP_CODE', message: 'That 6-digit Authenticator code did not match. Check your device clock and try again.' },
      });
    }

    const { raw, hashes } = generateRecoveryCodes(6);
    try {
      await pool.execute(
        'UPDATE users SET totp_secret = ?, totp_enabled = 1, recovery_codes_json = ? WHERE id = ?',
        [secret, JSON.stringify(hashes), request.user.id],
      );
      return response.json({ data: { totpEnabled: true, recoveryCodes: raw } });
    } catch (error) {
      console.error('TOTP enable failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Authenticator app could not be enabled' },
      });
    }
  });

  router.post('/totp/disable', authMiddleware, async (request, response) => {
    const parsed = totpDisableSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json(validationError(parsed.error));

    const { code } = parsed.data;
    try {
      const [rows] = await pool.execute(
        'SELECT totp_secret, totp_enabled, recovery_codes_json FROM users WHERE id = ? LIMIT 1',
        [request.user.id],
      );
      const user = rows[0];
      if (!user || !user.totp_enabled) {
        return response.json({ data: { totpEnabled: false } });
      }
      const normRec = normalizeRecoveryCode(code);
      const hashes = parseRecoveryList(user.recovery_codes_json);
      const valid = verifyTotpCode(user.totp_secret, code)
        || (normRec && hashes.includes(hashValue(normRec)));
      if (!valid) {
        return response.status(400).json({
          error: { code: 'INVALID_TOTP_CODE', message: 'Enter a valid current 6-digit code or backup recovery code to disable.' },
        });
      }

      await pool.execute(
        'UPDATE users SET totp_secret = NULL, totp_enabled = 0, recovery_codes_json = NULL WHERE id = ?',
        [request.user.id],
      );
      return response.json({ data: { totpEnabled: false } });
    } catch (error) {
      console.error('TOTP disable failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Authenticator app could not be disabled' },
      });
    }
  });

  router.post('/recovery/regenerate', authMiddleware, async (request, response) => {
    const { raw, hashes } = generateRecoveryCodes(6);
    try {
      await pool.execute(
        'UPDATE users SET recovery_codes_json = ? WHERE id = ?',
        [JSON.stringify(hashes), request.user.id],
      );
      return response.json({ data: { recoveryCodes: raw } });
    } catch (error) {
      console.error('Recovery code regeneration failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Recovery codes could not be regenerated' },
      });
    }
  });

  router.get('/sessions', authMiddleware, async (request, response) => {
    try {
      const [rows] = await pool.execute(
        `SELECT id, ip_address AS ipAddress, user_agent AS userAgent,
                created_at AS createdAt, expires_at AS expiresAt
         FROM auth_sessions
         WHERE user_id = ? AND revoked_at IS NULL AND expires_at > UTC_TIMESTAMP()
         ORDER BY created_at DESC LIMIT 25`,
        [request.user.id],
      );
      return response.json({
        data: rows.map((row) => ({
          ...row,
          isCurrent: row.id === request.user.sessionId,
        })),
      });
    } catch (error) {
      console.error('Active sessions lookup failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Active sessions are unavailable' },
      });
    }
  });

  router.delete('/sessions/:sessionId', authMiddleware, async (request, response) => {
    try {
      const [result] = await pool.execute(
        'UPDATE auth_sessions SET revoked_at = UTC_TIMESTAMP() WHERE id = ? AND user_id = ? AND revoked_at IS NULL',
        [request.params.sessionId, request.user.id],
      );
      if (request.params.sessionId === request.user.sessionId) {
        response.clearCookie(SESSION_COOKIE, clearCookieOptions(request));
      }
      return response.json({ data: { revoked: result.affectedRows > 0 } });
    } catch (error) {
      console.error('Session revoke failed:', error.code || 'unknown error');
      return response.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Session could not be revoked' },
      });
    }
  });

  router.get('/google', async (request, response) => {
    if (!config.google.clientId || !config.google.clientSecret) {
      return sendOAuthError(
        request,
        response,
        503,
        'GOOGLE_NOT_CONFIGURED',
        'Google sign-in is not configured. Add Google OAuth credentials.',
        'unavailable',
      );
    }

    let redirectUrl;
    try {
      redirectUrl = new URL(config.google.redirectUri);
    } catch {
      return sendOAuthError(
        request,
        response,
        503,
        'GOOGLE_NOT_CONFIGURED',
        'Google OAuth redirect URI is misconfigured.',
        'unavailable',
      );
    }

    const incomingHost = String(request.headers['x-forwarded-host'] || request.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const targetHost = redirectUrl.host.toLowerCase();

    if (incomingHost && incomingHost !== targetHost && request.query.canonical !== '1') {
      const incomingHostname = stripPort(incomingHost);
      const targetHostname = redirectUrl.hostname.toLowerCase();
      const clientIp = normalizeIp(request);
      const targetIsLoopback = isLoopbackHost(targetHostname);
      const incomingIsSameMachine = isLoopbackHost(incomingHostname)
        || isLoopbackHost(clientIp)
        || (clientIp !== 'unknown' && incomingHostname === clientIp.toLowerCase());

      if (targetIsLoopback && !incomingIsSameMachine) {
        return sendOAuthError(
          request,
          response,
          400,
          'GOOGLE_LOCALHOST_ONLY',
          'Google sign-in is configured for localhost only. Use email and password on remote LAN devices.',
          'localhost_only',
        );
      }

      const canonicalStartUrl = new URL('/api/auth/google', redirectUrl.origin);
      canonicalStartUrl.searchParams.set('canonical', '1');
      return response.redirect(canonicalStartUrl.toString());
    }

    const state = createOpaqueToken();
    const existingStates = parseGoogleStates(request.cookies?.[GOOGLE_STATE_COOKIE]);
    const nextStates = [...existingStates.filter((entry) => entry !== state).slice(-(MAX_GOOGLE_STATES - 1)), state];
    response.cookie(GOOGLE_STATE_COOKIE, nextStates.join('.'), {
      ...cookieOptions(request),
      maxAge: GOOGLE_STATE_TTL_MS,
    });

    const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authorizationUrl.search = new URLSearchParams({
      client_id: config.google.clientId,
      redirect_uri: config.google.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    });
    return response.redirect(authorizationUrl.toString());
  });

  router.get('/google/callback', async (request, response) => {
    const queryState = typeof request.query.state === 'string' ? request.query.state : '';
    const cookieStates = parseGoogleStates(request.cookies?.[GOOGLE_STATE_COOKIE]);
    const matchedIndex = queryState
      ? cookieStates.findIndex((candidate) => safeTokenEqual(candidate, queryState))
      : -1;

    if (matchedIndex === -1) {
      await recordAccessEvent(pool, request, {
        authMethod: 'google',
        outcome: 'failed',
        statusCode: 400,
        detail: 'Invalid or expired Google OAuth state',
      });
      return sendOAuthError(
        request,
        response,
        400,
        'INVALID_OAUTH_STATE',
        'Google sign-in state is invalid or expired',
        'invalid_state',
      );
    }

    const remainingStates = cookieStates.filter((_, index) => index !== matchedIndex);
    if (remainingStates.length) {
      response.cookie(GOOGLE_STATE_COOKIE, remainingStates.join('.'), {
        ...cookieOptions(request),
        maxAge: GOOGLE_STATE_TTL_MS,
      });
    } else {
      response.clearCookie(GOOGLE_STATE_COOKIE, clearCookieOptions(request));
    }

    if (request.query.error) {
      return sendOAuthError(
        request,
        response,
        400,
        'GOOGLE_AUTH_CANCELLED',
        'Google sign-in was cancelled',
        'cancelled',
      );
    }

    if (!request.query.code) {
      return sendOAuthError(
        request,
        response,
        400,
        'GOOGLE_CODE_MISSING',
        'Google did not return an authorization code',
        'failed',
      );
    }

    const { ip, userAgent } = sessionMeta(request);

    try {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: String(request.query.code),
          client_id: config.google.clientId,
          client_secret: config.google.clientSecret,
          redirect_uri: config.google.redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      const tokens = await tokenResponse.json();
      if (!tokenResponse.ok || !tokens.id_token) {
        return sendOAuthError(
          request,
          response,
          502,
          'GOOGLE_TOKEN_FAILED',
          'Google could not complete sign-in',
          'failed',
        );
      }

      const infoResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { authorization: `Bearer ${tokens.access_token}` },
      });
      const profile = await infoResponse.json();
      if (!infoResponse.ok || !profile.sub || !profile.email) {
        return sendOAuthError(
          request,
          response,
          502,
          'GOOGLE_PROFILE_FAILED',
          'Google profile could not be verified',
          'failed',
        );
      }

      const email = String(profile.email).trim().toLowerCase();
      const subject = String(profile.sub);
      if (profile.email_verified !== true) {
        await recordAccessEvent(pool, request, {
          email,
          authMethod: 'google',
          outcome: 'failed',
          statusCode: 403,
          detail: 'Google account email is not verified',
        });
        return sendOAuthError(
          request,
          response,
          403,
          'GOOGLE_EMAIL_NOT_VERIFIED',
          'The Google account email is not verified',
          'email_unverified',
        );
      }

      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [providerRows] = await connection.execute(
          'SELECT u.id, u.email, u.role_id, u.totp_enabled, u.two_factor_enabled, r.role_key, pp.username, pp.display_name FROM users u JOIN roles r ON r.id = u.role_id LEFT JOIN player_profiles pp ON pp.user_id = u.id WHERE u.auth_provider = ? AND u.provider_subject = ? LIMIT 1',
          ['google', subject],
        );

        let user = providerRows[0];
        if (!user) {
          const [emailRows] = await connection.execute(
            'SELECT u.id, u.email, u.role_id, u.totp_enabled, u.two_factor_enabled, r.role_key, pp.username, pp.display_name FROM users u JOIN roles r ON r.id = u.role_id LEFT JOIN player_profiles pp ON pp.user_id = u.id WHERE u.email = ? LIMIT 1',
            [email],
          );
          user = emailRows[0];

          if (user) {
            await connection.execute(
              'UPDATE users SET auth_provider = ?, provider_subject = ?, email_verified_at = COALESCE(email_verified_at, UTC_TIMESTAMP()) WHERE id = ?',
              ['google', subject, user.id],
            );
          } else {
            const userId = newId();
            const username = (String(profile.name || 'runner').replace(/[^A-Za-z0-9_]/g, '').slice(0, 16) || 'runner') + String(Date.now()).slice(-4);
            await connection.execute(
              'INSERT INTO users (id, email, password_hash, auth_provider, provider_subject, role_id, email_verified_at) VALUES (?, ?, NULL, ?, ?, 2, UTC_TIMESTAMP())',
              [userId, email, 'google', subject],
            );
            await connection.execute(
              'INSERT INTO player_profiles (user_id, username, display_name) VALUES (?, ?, ?)',
              [userId, username.slice(0, 16), String(profile.name || username).slice(0, 80)],
            );
            await connection.execute('INSERT INTO player_progress (user_id) VALUES (?)', [userId]);
            await connection.execute('INSERT IGNORE INTO user_skins (user_id, skin_key) VALUES (?, ?)', [userId, 'pip']);
            user = {
              id: userId,
              email,
              role_key: 'user',
              totp_enabled: 0,
              two_factor_enabled: 0,
              username: username.slice(0, 16),
              display_name: String(profile.name || username).slice(0, 80),
            };
          }
        }

        if (config.adminEmails.includes(email) && user.role_key !== 'admin') {
          await connection.execute('UPDATE users SET role_id = 1 WHERE id = ?', [user.id]);
          user.role_key = 'admin';
        }

        if (user.totp_enabled || user.two_factor_enabled) {
          const pendingToken = createOpaqueToken();
          await connection.execute(
            'INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE))',
            [newId(), user.id, hashValue(pendingToken)],
          );
          let devCode = '';
          if (!user.totp_enabled) {
            devCode = createVerificationCode();
            await connection.execute(
              'INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE))',
              [newId(), user.id, hashValue(devCode)],
            );
          }
          await connection.commit();
          response.cookie(MFA_PENDING_COOKIE, pendingToken, { ...cookieOptions(request), maxAge: 10 * 60 * 1000 });
          const params = new URLSearchParams({
            mfa: user.totp_enabled ? 'totp' : 'code',
            email,
            ...(devCode && process.env.NODE_ENV !== 'production' ? { code: devCode } : {}),
          });
          return response.redirect(`/login?${params.toString()}`);
        }

        const sessionToken = createOpaqueToken();
        const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
        await connection.execute(
          'INSERT INTO auth_sessions (id, user_id, token_hash, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
          [newId(), user.id, hashValue(sessionToken), ip, userAgent, expiresAt],
        );
        await connection.commit();

        await recordAccessEvent(pool, request, {
          userId: user.id,
          email,
          playerName: user.username,
          roleKey: user.role_key,
          authMethod: 'google',
          outcome: 'success',
          statusCode: 200,
          detail: `Signed in via Google (${user.username || email})`,
        });

        response.cookie(SESSION_COOKIE, sessionToken, cookieOptions(request));
        return response.redirect('/');
      } catch (error) {
        await connection.rollback().catch(() => {});
        console.error('Google account provisioning failed:', error.code || 'unknown error');
        return sendOAuthError(
          request,
          response,
          503,
          'DATABASE_UNAVAILABLE',
          'Google sign-in could not create or update the account',
          'unavailable',
        );
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('Google token exchange failed:', error.message);
      return sendOAuthError(
        request,
        response,
        502,
        'GOOGLE_CONNECTION_FAILED',
        'Google sign-in could not be reached',
        'unavailable',
      );
    }
  });

  router.post('/logout', authMiddleware, async (request, response) => {
    const token = request.cookies?.[SESSION_COOKIE];
    await pool.execute(
      'UPDATE auth_sessions SET revoked_at = UTC_TIMESTAMP() WHERE token_hash = ?',
      [hashValue(token)],
    ).catch(() => {});
    response.clearCookie(SESSION_COOKIE, clearCookieOptions(request));
    return response.json({ data: { loggedOut: true } });
  });

  router.get('/me', authMiddleware, async (request, response) => {
    return response.json({ data: { user: request.user } });
  });

  return router;
}

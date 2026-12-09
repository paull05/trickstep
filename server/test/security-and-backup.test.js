import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../app.js';
import {
  generateBase32Secret,
  generateTotpCode,
  normalizeRecoveryCode,
  verifyTotpCode,
} from '../auth/totp.js';

async function startServer(pool) {
  const server = createApp(pool).listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    }),
  };
}

test('runs/me returns paginated runs shape and runs/summary returns totals', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const pool = {
    execute: async (sql) => {
      if (sql.includes('FROM auth_sessions')) {
        return [[{
          user_id: 'user-1',
          email: 'runner@example.com',
          role_key: 'user',
          username: 'runner',
          display_name: 'Runner',
          avatar_uri: null,
          two_factor_enabled: 0,
        }]];
      }
      if (sql.includes('COUNT(*) AS total FROM game_runs')) {
        return [[{ total: 1 }]];
      }
      if (sql.includes('COUNT(*) AS runs FROM game_runs')) {
        return [[{ runs: 42 }]];
      }
      if (sql.includes('MIN(time_seconds) AS fastest')) {
        return [[{ fastest: '9.45' }]];
      }
      return [[]];
    },
    query: async (sql) => {
      if (sql.includes('FROM game_runs gr')) {
        return [[{
          id: 'run-1',
          level_index: 0,
          levelIndex: 0,
          level_name: 'Soft Landing',
          levelName: 'Soft Landing',
          time_seconds: '11.20',
          time: '11.20',
          deaths: 1,
          is_best: 1,
          isBest: 1,
          created_date: '2026-12-09T00:00:00.000Z',
          createdAt: '2026-12-09T00:00:00.000Z',
        }]];
      }
      return [[]];
    },
  };

  const server = await startServer(pool);
  try {
    const meRes = await fetch(`${server.baseUrl}/api/runs/me?levelIndex=0&limit=20&offset=0`, {
      headers: { cookie: 'trickstep_session=token' },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.data.total, 1);
    assert.equal(meBody.data.runs.length, 1);
    assert.equal(meBody.data.runs[0].level_name, 'Soft Landing');

    const summaryRes = await fetch(`${server.baseUrl}/api/runs/summary`);
    const summaryBody = await summaryRes.json();
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryBody.data.runs, 42);
    assert.equal(summaryBody.data.fastest, 9.45);
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('admin logs maps failed_attempt filter to failed outcome and includes intruder count', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  let capturedWhereParams = null;

  const pool = {
    execute: async (sql, params = []) => {
      if (sql.includes('FROM auth_sessions')) {
        return [[{
          user_id: 'admin-1',
          email: 'admin@example.com',
          role_key: 'admin',
          username: 'admin',
          display_name: 'Admin',
          avatar_uri: null,
          two_factor_enabled: 0,
        }]];
      }
      if (sql.includes('SELECT COUNT(*) AS count FROM login_records lr')) {
        capturedWhereParams = params;
        return [[{ count: 1 }]];
      }
      if (sql.includes('GROUP BY outcome')) {
        return [[
          { outcome: 'success', count: 3 },
          { outcome: 'pending_verification', count: 2 },
          { outcome: 'failed', count: 5 },
        ]];
      }
      if (sql.includes('INTERVAL 24 HOUR')) {
        return [[{ count: 4 }]];
      }
      return [[]];
    },
    query: async (sql) => {
      if (sql.includes('FROM audit_logs')) return [[]];
      if (sql.includes('FROM login_records lr')) {
        return [[{
          id: 'log-1',
          email: 'attacker@example.com',
          player_name: null,
          role: null,
          auth_method: 'password',
          ip_address: '192.168.1.55',
          device: 'Chrome',
          status_code: 401,
          outcome: 'failed',
          event: 'failed_attempt',
          detail: 'Failed password attempt (1/5)',
        }]];
      }
      return [[]];
    },
  };

  const server = await startServer(pool);
  try {
    const res = await fetch(`${server.baseUrl}/api/admin/logs?event=failed_attempt&limit=25`, {
      headers: { cookie: 'trickstep_session=admin-token' },
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(capturedWhereParams, ['failed']);
    assert.equal(body.data.stats.intruders, 5);
    assert.equal(body.data.stats.recent, 4);
    assert.equal(body.data.loginHistory[0].event, 'failed_attempt');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('brute-force guard locks out after 5 consecutive failed logins', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const pool = {
    execute: async () => [[]],
  };

  const server = await startServer(pool);
  try {
    const email = `intruder-${Date.now()}@example.com`;
    for (let i = 0; i < 5; i += 1) {
      const attempt = await fetch(`${server.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.168.10.99' },
        body: JSON.stringify({ email, password: 'WrongPassword!' }),
      });
      assert.equal(attempt.status, 401);
    }

    const locked = await fetch(`${server.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.168.10.99' },
      body: JSON.stringify({ email, password: 'WrongPassword!' }),
    });
    const body = await locked.json();
    assert.equal(locked.status, 429);
    assert.equal(body.error.code, 'TOO_MANY_ATTEMPTS');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('TOTP helper generates verifiable 6-digit RFC 6238 codes and normalizes recovery codes', () => {
  const secret = generateBase32Secret(20);
  assert.equal(secret.length, 32);
  const code = generateTotpCode(secret);
  assert.match(code, /^\d{6}$/);
  assert.equal(verifyTotpCode(secret, code), true);
  assert.equal(verifyTotpCode(secret, '000000' === code ? '111111' : '000000'), false);
  assert.equal(normalizeRecoveryCode(' abcd1234 '), 'ABCD-1234');
  assert.equal(normalizeRecoveryCode('short'), '');
});

test('/api/auth/totp/enable and /api/auth/verify-2fa verify TOTP with pending MFA cookie', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const secret = generateBase32Secret(20);
  const validCode = generateTotpCode(secret);
  let savedTotpSecret = null;
  let issuedSessionInserted = false;

  const connection = {
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release: () => {},
    execute: async (sql, params = []) => {
      if (sql.includes('FROM email_verification_tokens evt')) {
        return [[{
          pending_id: 'evt-pending-1',
          user_id: 'user-1',
          totp_secret: savedTotpSecret || secret,
          totp_enabled: 1,
          two_factor_enabled: 0,
          recovery_codes_json: '[]',
          role_key: 'admin',
          username: 'paul_admin',
          display_name: 'Paul Admin',
          auth_provider: 'google',
        }]];
      }
      if (sql.includes('INSERT INTO auth_sessions')) {
        issuedSessionInserted = true;
        return [{ affectedRows: 1 }];
      }
      return [{ affectedRows: 1 }];
    },
  };

  const pool = {
    getConnection: async () => connection,
    execute: async (sql, params = []) => {
      if (sql.includes('FROM auth_sessions')) {
        return [[{
          session_id: 'sess-1',
          user_id: 'user-1',
          email: 'paul@example.com',
          role_key: 'admin',
          username: 'paul_admin',
          display_name: 'Paul Admin',
          avatar_uri: null,
          two_factor_enabled: 0,
          totp_enabled: 0,
          auth_provider: 'google',
          email_verified_at: '2026-01-01T00:00:00Z',
        }]];
      }
      if (sql.includes('UPDATE users SET totp_secret')) {
        savedTotpSecret = params[0];
        return [{ affectedRows: 1 }];
      }
      return [{ affectedRows: 1 }];
    },
  };

  const server = await startServer(pool);
  try {
    const enableRes = await fetch(`${server.baseUrl}/api/auth/totp/enable`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: 'trickstep_session=valid-admin-session',
      },
      body: JSON.stringify({ secret, code: validCode }),
    });
    const enableBody = await enableRes.json();
    assert.equal(enableRes.status, 200);
    assert.equal(enableBody.data.totpEnabled, true);
    assert.equal(enableBody.data.recoveryCodes.length, 6);
    assert.equal(savedTotpSecret, secret);

    const noCookieRes = await fetch(`${server.baseUrl}/api/auth/verify-2fa`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'paul@example.com', code: validCode }),
    });
    assert.equal(noCookieRes.status, 401);

    const verifyRes = await fetch(`${server.baseUrl}/api/auth/verify-2fa`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: 'trickstep_mfa_pending=pending-challenge-token',
      },
      body: JSON.stringify({ email: 'paul@example.com', code: validCode }),
    });
    const verifyBody = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyBody.data.user.email, 'paul@example.com');
    assert.equal(issuedSessionInserted, true);
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

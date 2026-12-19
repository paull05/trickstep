import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../app.js';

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

const silentPool = {
  execute: async () => [[]],
  getConnection: async () => ({
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release: () => {},
    execute: async (sql) => sql.includes('WHERE email =') ? [[]] : [[]],
  }),
};

test('auth rejects malformed registration and login input', async () => {
  const originalInfo = console.info;
  const originalError = console.error;
  console.info = () => {};
  console.error = () => {};
  const server = await startServer(silentPool);

  try {
    const register = await fetch(`${server.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'bad', username: 'a', password: 'short' }),
    });
    const login = await fetch(`${server.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'bad', password: '' }),
    });

    assert.equal(register.status, 400);
    assert.equal((await register.json()).error.code, 'VALIDATION_ERROR');
    assert.equal(login.status, 400);
    assert.equal((await login.json()).error.code, 'VALIDATION_ERROR');
  } finally {
    console.info = originalInfo;
    console.error = originalError;
    await server.close();
  }
});

test('run submission and profile routes require authentication', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const server = await startServer(silentPool);

  try {
    const run = await fetch(`${server.baseUrl}/api/runs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ levelIndex: 0, time: 12.5, deaths: 0 }),
    });
    const me = await fetch(`${server.baseUrl}/api/auth/me`);

    assert.equal(run.status, 401);
    assert.equal((await run.json()).error.code, 'AUTH_REQUIRED');
    assert.equal(me.status, 401);
    assert.equal((await me.json()).error.code, 'AUTH_REQUIRED');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('progress route returns server-owned player values for the session user', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const server = await startServer({
    execute: async (sql) => {
      if (sql.includes('FROM auth_sessions')) {
        return [[{
          user_id: 'session-user',
          email: 'runner@example.com',
          role_key: 'user',
          username: 'runner',
          display_name: 'Runner',
          avatar_uri: null,
        }]];
      }
      if (sql.includes('FROM player_progress')) {
        return [[{
          username: 'runner', coins: 321, diamonds: 8, xp: 540,
          levels_cleared: 2, total_runs: 7, total_deaths: 3,
          total_seconds: '91.50', unlocked_levels: 4, selected_skin: 'mint',
        }]];
      }
      if (sql.includes('FROM level_bests')) {
        return [[{ level_index: 1, time_seconds: '12.25', deaths: 0 }]];
      }
      if (sql.includes('FROM user_achievements')) {
        return [[{ achievement_key: 'first_clear' }]];
      }
      if (sql.includes('FROM user_skins')) {
        return [[{ skin_key: 'pip' }]];
      }
      return [[]];
    },
  });

  try {
    const response = await fetch(`${server.baseUrl}/api/me/progress`, {
      headers: { cookie: 'trickstep_session=valid-session-token' },
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.data.user.id, 'session-user');
    assert.equal(body.data.record.coins, 321);
    assert.equal(body.data.record.dias, 8);
    assert.equal(body.data.record.xp, 540);
    assert.equal(body.data.record.skin, 'mint');
    assert.deepEqual(body.data.record.best, { '1': { time: 12.25, deaths: 0 } });
    assert.deepEqual(body.data.record.achievements, ['first_clear']);
    assert.deepEqual(body.data.record.skins, ['pip']);
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('leaderboard rejects invalid level indexes', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const server = await startServer(silentPool);

  try {
    const response = await fetch(`${server.baseUrl}/api/runs/leaderboard?levelIndex=20`);
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.equal(body.error.code, 'INVALID_LEVEL_INDEX');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('ordinary authenticated users receive 403 before admin queries execute', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  let adminQueryExecuted = false;
  const server = await startServer({
    execute: async (sql) => {
      if (sql.includes('FROM auth_sessions')) {
        return [[{
          user_id: 'ordinary-user',
          email: 'runner@example.com',
          role_key: 'user',
          username: 'runner',
          display_name: 'Runner',
          avatar_uri: null,
        }]];
      }
      adminQueryExecuted = true;
      return [[]];
    },
  });

  try {
    const response = await fetch(`${server.baseUrl}/api/admin/players`, {
      headers: { cookie: 'trickstep_session=valid-session-token' },
    });
    const body = await response.json();
    assert.equal(response.status, 403);
    assert.equal(body.error.code, 'FORBIDDEN');
    assert.equal(adminQueryExecuted, false);
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('daily reward is calculated by the server and cannot be claimed twice', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  let claimed = '';
  const server = await startServer({
    execute: async (sql) => sql.includes('FROM auth_sessions')
      ? [[{
        user_id: 'daily-user',
        email: 'runner@example.com',
        role_key: 'user',
        username: 'runner',
        display_name: 'Runner',
        avatar_uri: null,
      }]]
      : [[]],
    getConnection: async () => ({
      beginTransaction: async () => {},
      commit: async () => {},
      rollback: async () => {},
      release: () => {},
      execute: async (sql, params = []) => {
        if (sql.includes('SELECT coins, diamonds')) {
          return [[{ coins: 5, diamonds: 0, daily_claimed_on: claimed || null, daily_streak: 0 }]];
        }
        if (sql.includes('SELECT UTC_DATE')) return [[{ today: '2026-12-09' }]];
        if (sql.includes('UPDATE player_progress')) claimed = params[2];
        return [{ affectedRows: 1 }];
      },
    }),
  });

  try {
    const first = await fetch(`${server.baseUrl}/api/player/daily-reward`, {
      method: 'POST',
      headers: { cookie: 'trickstep_session=valid-session-token', 'content-type': 'application/json' },
      body: JSON.stringify({ coins: 999999, diamonds: 999999 }),
    });
    const firstBody = await first.json();
    const second = await fetch(`${server.baseUrl}/api/player/daily-reward`, {
      method: 'POST',
      headers: { cookie: 'trickstep_session=valid-session-token', 'content-type': 'application/json' },
      body: JSON.stringify({}),
    });

    assert.equal(first.status, 200);
    assert.equal(firstBody.data.coinsEarned, 40);
    assert.equal(firstBody.data.diamondsEarned, 0);
    assert.equal(second.status, 409);
    assert.equal((await second.json()).error.code, 'ALREADY_CLAIMED');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('Google OAuth canonicalizes host mismatches and supports concurrent state cookies', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const server = await startServer(silentPool);

  try {
    const mismatchRes = await fetch(`${server.baseUrl}/api/auth/google`, {
      redirect: 'manual',
    });
    assert.equal(mismatchRes.status, 302);
    const mismatchLocation = mismatchRes.headers.get('location') || '';
    assert.match(mismatchLocation, /^http:\/\/localhost:5173\/api\/auth\/google\?canonical=1$/);

    const firstStart = await fetch(`${server.baseUrl}/api/auth/google?canonical=1`, {
      redirect: 'manual',
    });
    assert.equal(firstStart.status, 302);
    const firstLocation = new URL(firstStart.headers.get('location'));
    const firstState = firstLocation.searchParams.get('state');
    assert.ok(firstState && firstState.length >= 16);
    const firstCookieHeader = firstStart.headers.get('set-cookie') || '';
    const firstCookiePair = firstCookieHeader.split(';')[0];

    const secondStart = await fetch(`${server.baseUrl}/api/auth/google?canonical=1`, {
      redirect: 'manual',
      headers: { cookie: firstCookiePair },
    });
    assert.equal(secondStart.status, 302);
    const secondLocation = new URL(secondStart.headers.get('location'));
    const secondState = secondLocation.searchParams.get('state');
    assert.ok(secondState && secondState !== firstState);
    const combinedCookiePair = (secondStart.headers.get('set-cookie') || '').split(';')[0];

    const cancelledFirst = await fetch(
      `${server.baseUrl}/api/auth/google/callback?state=${encodeURIComponent(firstState)}&error=access_denied`,
      {
        redirect: 'manual',
        headers: {
          cookie: combinedCookiePair,
          accept: 'text/html,application/xhtml+xml',
        },
      },
    );
    assert.equal(cancelledFirst.status, 302);
    assert.equal(cancelledFirst.headers.get('location'), '/login?oauthError=cancelled');
    const remainingCookiePair = (cancelledFirst.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(remainingCookiePair.includes(secondState));
    assert.ok(!remainingCookiePair.includes(firstState));

    const apiInvalid = await fetch(`${server.baseUrl}/api/auth/google/callback?state=stale-token`, {
      redirect: 'manual',
      headers: { accept: 'application/json' },
    });
    assert.equal(apiInvalid.status, 400);
    assert.equal((await apiInvalid.json()).error.code, 'INVALID_OAUTH_STATE');

    const browserInvalid = await fetch(`${server.baseUrl}/api/auth/google/callback?state=stale-token`, {
      redirect: 'manual',
      headers: { accept: 'text/html,application/xhtml+xml' },
    });
    assert.equal(browserInvalid.status, 302);
    assert.equal(browserInvalid.headers.get('location'), '/login?oauthError=invalid_state');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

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

test('skin purchase uses session ownership and catalog prices inside a transaction', async () => {
  const statements = [];
  const originalInfo = console.info;
  console.info = () => {};
  const pool = {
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
      return [[]];
    },
    getConnection: async () => ({
      beginTransaction: async () => statements.push({ type: 'begin' }),
      commit: async () => statements.push({ type: 'commit' }),
      rollback: async () => statements.push({ type: 'rollback' }),
      release: () => {},
      execute: async (sql, params = []) => {
        statements.push({ sql, params });
        if (sql.includes('SELECT coins, diamonds')) return [[{ coins: 200, diamonds: 3 }]];
        if (sql.includes('FROM skins')) return [[{ skin_key: 'ember', coin_price: 150, diamond_price: 0 }]];
        if (sql.includes('FROM user_skins')) return [[]];
        return [[]];
      },
    }),
  };
  const server = await startServer(pool);

  try {
    const response = await fetch(`${server.baseUrl}/api/shop/purchase`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie: 'trickstep_session=valid-session-token',
      },
      body: JSON.stringify({ skinId: 'ember', coins: 1, userId: 'other-user' }),
    });
    const body = await response.json();
    const balanceUpdate = statements.find((entry) => entry.sql?.includes('UPDATE player_progress'));

    assert.equal(response.status, 201);
    assert.deepEqual(body.data, { skinId: 'ember', coins: 50, diamonds: 3, equipped: true });
    assert.deepEqual(balanceUpdate.params, [50, 3, 'ember', 'session-user']);
    assert.equal(statements[0].type, 'begin');
    assert.equal(statements.at(-1).type, 'commit');
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('shop endpoints reject unauthenticated requests', async () => {
  const originalInfo = console.info;
  console.info = () => {};
  const server = await startServer({ execute: async () => [[]] });

  try {
    const response = await fetch(`${server.baseUrl}/api/shop/purchase`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ skinId: 'ember' }),
    });
    assert.equal(response.status, 401);
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});
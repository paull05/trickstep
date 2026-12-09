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

test('level catalog reads from MySQL queries and validates requested index', async () => {
  const queries = [];
  const originalInfo = console.info;
  console.info = () => {};
  const levels = [
    { levelIndex: 0, name: 'Soft Landing' },
    { levelIndex: 1, name: 'Hollow Walk' },
  ];
  const server = await startServer({
    execute: async (sql, params = []) => {
      queries.push({ sql, params });
      if (sql.includes('WHERE level_index = ?')) {
        return [levels.filter((level) => level.levelIndex === params[0])];
      }
      return [levels];
    },
  });

  try {
    const listResponse = await fetch(`${server.baseUrl}/api/levels`);
    const singleResponse = await fetch(`${server.baseUrl}/api/levels/1`);
    const missingResponse = await fetch(`${server.baseUrl}/api/levels/99`);
    const invalidResponse = await fetch(`${server.baseUrl}/api/levels/-1`);
    const listBody = await listResponse.json();
    const singleBody = await singleResponse.json();
    const missingBody = await missingResponse.json();
    const invalidBody = await invalidResponse.json();

    assert.equal(listResponse.status, 200);
    assert.deepEqual(listBody.data, levels);
    assert.equal(singleResponse.status, 200);
    assert.deepEqual(singleBody.data, levels[1]);
    assert.equal(missingResponse.status, 404);
    assert.equal(missingBody.error.code, 'LEVEL_NOT_FOUND');
    assert.equal(invalidResponse.status, 400);
    assert.equal(invalidBody.error.code, 'INVALID_LEVEL_INDEX');
    assert.equal(queries[1].sql.includes('?'), true);
    assert.deepEqual(queries[1].params, [1]);
  } finally {
    console.info = originalInfo;
    await server.close();
  }
});

test('level catalog returns a safe database error when MySQL is unavailable', async () => {
  const originalInfo = console.info;
  const originalError = console.error;
  console.info = () => {};
  console.error = () => {};
  const server = await startServer({
    execute: async () => {
      const error = new Error('private database detail');
      error.code = 'ECONNREFUSED';
      throw error;
    },
  });

  try {
    const response = await fetch(`${server.baseUrl}/api/levels`);
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
    assert.equal(JSON.stringify(body).includes('private database detail'), false);
  } finally {
    console.info = originalInfo;
    console.error = originalError;
    await server.close();
  }
});

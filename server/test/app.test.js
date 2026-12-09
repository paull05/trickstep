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

test('health routes, errors, and request logs use real HTTP behavior', async () => {
  const logEntries = [];
  const originalInfo = console.info;
  const originalError = console.error;
  console.info = (line) => logEntries.push(JSON.parse(line));
  console.error = () => {};

  try {
    const healthyServer = await startServer({ query: async () => [[{ ok: 1 }]] });
    try {
      const live = await fetch(`${healthyServer.baseUrl}/api/health/live`);
      const ready = await fetch(`${healthyServer.baseUrl}/api/health/ready`);
      const missing = await fetch(`${healthyServer.baseUrl}/api/not-real`);
      const malformedJson = await fetch(`${healthyServer.baseUrl}/api/not-real`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      });

      assert.deepEqual(
        [live.status, ready.status, missing.status, malformedJson.status],
        [200, 200, 404, 400],
      );
    } finally {
      await healthyServer.close();
    }

    const unavailableServer = await startServer({
      query: async () => {
        const error = new Error('private database detail');
        error.code = 'ECONNREFUSED';
        throw error;
      },
    });
    try {
      const response = await fetch(`${unavailableServer.baseUrl}/api/health/ready`);
      const body = await response.json();
      assert.equal(response.status, 503);
      assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
      assert.equal(JSON.stringify(body).includes('private database detail'), false);
    } finally {
      await unavailableServer.close();
    }

    assert.deepEqual(
      logEntries.map((entry) => entry.path),
      [
        '/api/health/live',
        '/api/health/ready',
        '/api/not-real',
        '/api/not-real',
        '/api/health/ready',
      ],
    );
  } finally {
    console.info = originalInfo;
    console.error = originalError;
  }
});

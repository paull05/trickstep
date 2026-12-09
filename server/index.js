import { createApp } from './app.js';
import { config } from './config.js';
import { pool } from './db/pool.js';
import { attachWebSocketServer } from './realtime/wsHub.js';

const app = createApp(pool);
const server = app.listen(config.port, config.host, () => {
  console.info(`Trickstep API listening on http://${config.host}:${config.port}`);
});

const wss = attachWebSocketServer(server, pool);

async function shutdown(signal) {
  console.info(`${signal} received; shutting down API`);
  for (const client of wss.clients) {
    client.terminate();
  }
  wss.close();
  server.closeAllConnections?.();
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

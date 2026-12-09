import express from 'express';
import cookieParser from 'cookie-parser';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { createHealthRouter } from './routes/health.js';
import { createLevelsRouter } from './routes/levels.js';
import { createAuthRouter } from './routes/auth.js';
import { createRunsRouter } from './routes/runs.js';
import { createMeRouter } from './routes/me.js';
import { createShopRouter } from './routes/shop.js';
import { createMessagesRouter } from './routes/messages.js';
import { createPlayerRouter } from './routes/player.js';
import { createAdminRouter } from './routes/admin.js';
import { createSessionsRouter } from './routes/sessions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const DIST_INDEX = path.join(DIST_DIR, 'index.html');

export function createApp(pool) {
  const app = express();

  app.set('trust proxy', 'loopback');
  app.disable('x-powered-by');
  app.use((request, response, next) => {
    const requestId = randomUUID();
    const startedAt = Date.now();
    request.requestId = requestId;
    request.startedAt = startedAt;
    response.setHeader('X-Request-Id', requestId);
    response.on('finish', () => {
      console.info(JSON.stringify({
        requestId,
        method: request.method,
        path: request.originalUrl.split('?')[0],
        status: response.statusCode,
        durationMs: Date.now() - startedAt,
      }));
    });
    next();
  });
  app.use('/api/player/avatar', express.json({ limit: '512kb' }));
  app.use(express.json({ limit: '32kb' }));
  app.use(cookieParser());

  app.use('/api/health', createHealthRouter(pool));
  app.use('/api/levels', createLevelsRouter(pool));
  app.use('/api/auth', createAuthRouter(pool));
  app.use('/api/runs', createRunsRouter(pool));
  app.use('/api/me', createMeRouter(pool));
  app.use('/api/shop', createShopRouter(pool));
  app.use('/api/messages', createMessagesRouter(pool));
  app.use('/api/player', createPlayerRouter(pool));
  app.use('/api/admin', createAdminRouter(pool));
  app.use('/api/sessions', createSessionsRouter(pool));

  app.use('/api', (_request, response) => {
    response.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
    });
  });

  if (existsSync(DIST_INDEX)) {
    app.use(express.static(DIST_DIR));
    app.get(/^\/(?!api\/|ws$).*/, (_request, response) => {
      response.sendFile(DIST_INDEX);
    });
  }

  app.use((_request, response) => {
    response.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
    });
  });

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({
        error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' },
      });
    }

    console.error('Unhandled API error:', error.code || 'unknown error');
    return response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
    });
  });

  return app;
}

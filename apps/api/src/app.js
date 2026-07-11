import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import { dbState } from './config/db.js';
import { swaggerRouter } from './docs/swagger.js';
import { apiRouter } from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

/**
 * Komposisi aplikasi Express (tanpa listen) — mudah diuji dengan supertest.
 */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Healthcheck — dipakai Docker Compose & monitoring
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'destinesia-api',
      version: '0.1.0',
      db: dbState(),
      uptime: Math.round(process.uptime()),
    });
  });

  app.use('/docs', swaggerRouter);
  app.use('/api/v1', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

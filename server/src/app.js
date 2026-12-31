import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { buildApiRouter } from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

/**
 * Creates and configures the Express application.
 * Accepting a dbPool parameter makes unit/contract testing clean without live MySQL.
 */
export function createApp(dbPool, options = {}) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy.'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'EasyLeave HR Tools REST API is running.',
      docs: 'See documentation/api-documentation.md',
      health: '/api/health',
    });
  });

  app.use('/api', buildApiRouter(dbPool, options));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

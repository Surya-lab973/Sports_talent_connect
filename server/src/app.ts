import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { AGE_GROUPS, SPORTS, SPORT_CONFIG } from './config/sports.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { athleteRouter } from './routes/athleteRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { coachListRouter } from './routes/coachListRoutes.js';
import { shortlistRouter } from './routes/shortlistRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST_DIR = path.resolve(__dirname, '../../client/dist');
const CLIENT_INDEX_FILE = path.join(CLIENT_DIST_DIR, 'index.html');

function getDatabaseStatus(): 'connected' | 'connecting' | 'disconnecting' | 'disconnected' {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
}

export function createApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  if (env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    const database = getDatabaseStatus();
    const ok = database === 'connected';
    res.status(ok ? 200 : 503).json({
      status: ok ? 'ok' : 'degraded',
      database,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/sports', (_req, res) => {
    res.status(200).json({
      sports: SPORTS,
      ageGroups: AGE_GROUPS,
      configs: SPORT_CONFIG,
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/athletes', athleteRouter);
  app.use('/api/shortlist', shortlistRouter);
  app.use('/api/coach', coachListRouter);

  // Unknown API routes always return JSON 404 (never index.html).
  app.use('/api', notFoundHandler);

  // Serve built Vite client from the same origin when client/dist exists.
  if (fs.existsSync(CLIENT_INDEX_FILE)) {
    app.use(express.static(CLIENT_DIST_DIR, { index: false }));
    app.use((req, res, next) => {
      if ((req.method === 'GET' || req.method === 'HEAD') && !req.path.startsWith('/api')) {
        res.sendFile(CLIENT_INDEX_FILE, (err) => {
          if (err) next(err);
        });
        return;
      }
      next();
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

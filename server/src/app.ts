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

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

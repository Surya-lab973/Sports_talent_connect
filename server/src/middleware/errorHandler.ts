import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { HttpError } from '../lib/errors.js';

interface MongoDuplicateError {
  code?: number;
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Route not found', code: 'NOT_FOUND' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code ?? 'REQUEST_ERROR',
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      error: 'Invalid identifier format',
      code: 'INVALID_ID',
    });
    return;
  }

  const maybeDuplicate = err as MongoDuplicateError;
  if (typeof maybeDuplicate === 'object' && maybeDuplicate !== null && maybeDuplicate.code === 11000) {
    res.status(409).json({
      error: 'A record with this unique value already exists',
      code: 'CONFLICT',
    });
    return;
  }

  if (env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}

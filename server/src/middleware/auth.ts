import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { HttpError } from '../lib/errors.js';
import type { UserRole } from '../types/express.js';

const TokenPayloadSchema = z.object({
  sub: z.string().regex(/^[0-9a-fA-F]{24}$/),
  role: z.enum(['athlete', 'coach']),
  name: z.string().min(1),
  email: z.string().min(1),
});

export function signAuthToken(payload: {
  id: string;
  role: UserRole;
  name: string;
  email: string;
}): string {
  return jwt.sign(
    {
      sub: payload.id,
      role: payload.role,
      name: payload.name,
      email: payload.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      algorithm: 'HS256',
    }
  );
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next(new HttpError(401, 'Authentication required', 'AUTH_REQUIRED'));
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    next(new HttpError(401, 'Authentication token missing', 'AUTH_MISSING'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    const parsed = TokenPayloadSchema.safeParse(decoded);
    if (!parsed.success) {
      next(new HttpError(401, 'Invalid authentication token', 'AUTH_INVALID'));
      return;
    }

    req.authUser = {
      id: parsed.data.sub,
      role: parsed.data.role,
      name: parsed.data.name,
      email: parsed.data.email,
    };
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired authentication token', 'AUTH_EXPIRED'));
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new HttpError(401, 'Authentication required', 'AUTH_REQUIRED'));
      return;
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      next(new HttpError(403, 'You do not have permission to perform this action', 'FORBIDDEN'));
      return;
    }

    next();
  };
}

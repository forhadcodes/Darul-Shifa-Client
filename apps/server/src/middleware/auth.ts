import { type AuthUser, ROLES, type Role } from '@darul-shifa/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { ApiError } from './error.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser & { isSuspended?: boolean };
    }
  }
}

// Better Auth JWT plugin exposes its signing keys at CLIENT_URL/api/auth/jwks.
const jwks = createRemoteJWKSet(new URL(`${env.CLIENT_URL}/api/auth/jwks`));

export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };

export const verifyToken = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new ApiError(401, 'Missing or invalid token');

  try {
    const { payload } = await jwtVerify(header.slice(7), jwks);
    const role = ROLES.includes(payload.role as Role) ? (payload.role as Role) : 'user';
    req.user = {
      id: String(payload.sub ?? payload.id ?? ''),
      role,
      status: payload.status as string | undefined,
      isSuspended: payload.isSuspended === true,
    };
    next();
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
});

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    const user = req.user;
    if (!user) return next(new ApiError(401, 'Unauthorized'));

    const suspended = user.isSuspended || String(user.status ?? '').toLowerCase() === 'suspended';
    if (suspended) return next(new ApiError(403, 'Account suspended'));
    if (!roles.includes(user.role)) return next(new ApiError(403, 'Forbidden'));

    next();
  };
}

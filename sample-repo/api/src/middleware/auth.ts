import type { User } from '@orderdesk/shared';
import type { Request, RequestHandler, Response } from 'express';
import { forbidden, unauthorized } from '../errors';
import type { AuthService } from '../services/authService';

export interface AuthMiddleware {
  requireAuth: RequestHandler;
  requireAdmin: RequestHandler;
}

export function bearerToken(req: Request): string {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw unauthorized();
  }
  return token;
}

export function currentUser(res: Response): User {
  return res.locals.user as User;
}

export function createAuthMiddleware(authService: AuthService): AuthMiddleware {
  return {
    requireAuth: (req, res, next) => {
      res.locals.user = authService.authenticate(bearerToken(req));
      next();
    },
    requireAdmin: (_req, res, next) => {
      if (currentUser(res).role !== 'admin') {
        throw forbidden();
      }
      next();
    },
  };
}

import { Router } from 'express';
import { bearerToken, type AuthMiddleware } from '../middleware/auth';
import type { AuthService } from '../services/authService';
import { parseLogin } from '../validation';

export function authRoutes(authService: AuthService, { requireAuth }: AuthMiddleware): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    res.json(authService.login(parseLogin(req.body)));
  });

  router.post('/logout', requireAuth, (req, res) => {
    authService.logout(bearerToken(req));
    res.status(204).end();
  });

  return router;
}

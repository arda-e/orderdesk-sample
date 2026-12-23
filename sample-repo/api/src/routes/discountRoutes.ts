import { Router } from 'express';
import type { AuthMiddleware } from '../middleware/auth';
import type { OrderService } from '../services/orderService';
import { parseOrderRequest } from '../validation';

export function discountRoutes(orderService: OrderService, { requireAuth }: AuthMiddleware): Router {
  const router = Router();

  router.post('/quote', requireAuth, (req, res) => {
    res.json(orderService.quote(parseOrderRequest(req.body)));
  });

  return router;
}

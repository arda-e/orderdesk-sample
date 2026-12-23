import { ORDER_STATUSES, type OrderStatus } from '@orderdesk/shared';
import { Router } from 'express';
import { badRequest } from '../errors';
import type { AuthMiddleware } from '../middleware/auth';
import { parsePageRequest } from '../pagination';
import type { OrderService } from '../services/orderService';
import { parseId } from '../validation';

function parseStatus(value: unknown): OrderStatus {
  if (!ORDER_STATUSES.includes(value as OrderStatus)) {
    throw badRequest(`status must be one of ${ORDER_STATUSES.join(', ')}`);
  }
  return value as OrderStatus;
}

export function adminRoutes(orderService: OrderService, { requireAuth, requireAdmin }: AuthMiddleware): Router {
  const router = Router();
  router.use(requireAuth, requireAdmin);

  router.get('/orders', (req, res) => {
    const status = req.query.status === undefined ? undefined : parseStatus(req.query.status);
    res.json(orderService.list({ status }, parsePageRequest(req.query)));
  });

  router.patch('/orders/:id/status', (req, res) => {
    res.json(orderService.changeStatus(parseId(req.params.id), parseStatus(req.body?.status)));
  });

  return router;
}

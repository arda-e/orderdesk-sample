import { Router } from 'express';
import { currentUser, type AuthMiddleware } from '../middleware/auth';
import { parsePageRequest } from '../pagination';
import type { OrderService } from '../services/orderService';
import { parseId, parseOrderRequest } from '../validation';

export function orderRoutes(orderService: OrderService, { requireAuth }: AuthMiddleware): Router {
  const router = Router();
  router.use(requireAuth);

  router.post('/', (req, res) => {
    res.status(201).json(orderService.place(currentUser(res), parseOrderRequest(req.body)));
  });

  router.get('/', (req, res) => {
    res.json(orderService.list({ customerId: currentUser(res).id }, parsePageRequest(req.query)));
  });

  router.get('/:id', (req, res) => {
    res.json(orderService.get(currentUser(res), parseId(req.params.id)));
  });

  router.post('/:id/pay', (req, res) => {
    res.json(orderService.pay(currentUser(res), parseId(req.params.id)));
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(orderService.cancel(currentUser(res), parseId(req.params.id)));
  });

  return router;
}

import { Router } from 'express';
import type { AuthMiddleware } from '../middleware/auth';
import { parsePageRequest } from '../pagination';
import type { ProductService } from '../services/productService';
import { parseId, parseProduct, parseProductPatch } from '../validation';

export function productRoutes(productService: ProductService, { requireAuth, requireAdmin }: AuthMiddleware): Router {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(productService.list(parsePageRequest(req.query)));
  });

  router.get('/:id', (req, res) => {
    res.json(productService.get(parseId(req.params.id)));
  });

  router.post('/', requireAuth, requireAdmin, (req, res) => {
    res.status(201).json(productService.create(parseProduct(req.body)));
  });

  router.patch('/:id', requireAuth, (req, res) => {
    res.json(productService.update(parseId(req.params.id), parseProductPatch(req.body)));
  });

  return router;
}

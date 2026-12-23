import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { createAuthMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { DiscountRepository } from './repositories/discountRepository';
import { OrderRepository } from './repositories/orderRepository';
import { ProductRepository } from './repositories/productRepository';
import { SessionRepository } from './repositories/sessionRepository';
import { UserRepository } from './repositories/userRepository';
import { adminRoutes } from './routes/adminRoutes';
import { authRoutes } from './routes/authRoutes';
import { discountRoutes } from './routes/discountRoutes';
import { orderRoutes } from './routes/orderRoutes';
import { productRoutes } from './routes/productRoutes';
import { AuthService } from './services/authService';
import { DiscountService } from './services/discountService';
import { OrderService } from './services/orderService';
import { ProductService } from './services/productService';

export function createApp(db: DatabaseSync): Express {
  const products = new ProductRepository(db);
  const authService = new AuthService(new UserRepository(db), new SessionRepository(db));
  const productService = new ProductService(products);
  const discountService = new DiscountService(new DiscountRepository(db));
  const orderService = new OrderService(new OrderRepository(db), products, discountService);
  const auth = createAuthMiddleware(authService);

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes(authService, auth));
  app.use('/api/products', productRoutes(productService, auth));
  app.use('/api/discounts', discountRoutes(orderService, auth));
  app.use('/api/orders', orderRoutes(orderService, auth));
  app.use('/api/admin', adminRoutes(orderService, auth));
  app.use(errorHandler);
  return app;
}

# Traceability

Source paths are relative to the repository root. "-" means there is no dedicated automated test.

| Requirement | API routes | Screens | Source files | Tests |
| --- | --- | --- | --- | --- |
| REQ-001 | `POST /api/auth/login` | Login | `api/src/routes/authRoutes.ts`, `api/src/services/authService.ts`, `api/src/repositories/userRepository.ts`, `api/src/repositories/sessionRepository.ts`, `web/src/pages/LoginPage.tsx`, `web/src/auth/AuthContext.tsx` | `tests/api/auth.test.ts` |
| REQ-002 | `POST /api/discounts/quote`, `/api/orders/*`, `/api/admin/*` | Cart, My orders, Admin orders | `api/src/middleware/auth.ts`, `web/src/components/RequireAuth.tsx` | `tests/api/auth.test.ts` |
| REQ-003 | `POST /api/products`, `PATCH /api/products/:id`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status` | Admin orders | `api/src/middleware/auth.ts`, `api/src/routes/productRoutes.ts`, `api/src/routes/adminRoutes.ts`, `web/src/App.tsx` | `tests/api/auth.test.ts`, `tests/api/products.test.ts` |
| REQ-004 | `POST /api/auth/logout` | Navigation bar | `api/src/routes/authRoutes.ts`, `api/src/services/authService.ts`, `web/src/components/NavBar.tsx` | `tests/api/auth.test.ts` |
| REQ-005 | `GET /api/products` | Products | `api/src/routes/productRoutes.ts`, `api/src/services/productService.ts`, `api/src/repositories/productRepository.ts`, `api/src/pagination.ts`, `web/src/pages/ProductsPage.tsx`, `web/src/components/Pager.tsx` | `tests/api/products.test.ts` |
| REQ-006 | `GET /api/products/:id` | - | `api/src/routes/productRoutes.ts`, `api/src/services/productService.ts` | `tests/api/products.test.ts` |
| REQ-007 | `POST /api/products` | - | `api/src/routes/productRoutes.ts`, `api/src/services/productService.ts`, `api/src/validation.ts` | `tests/api/products.test.ts` |
| REQ-008 | `PATCH /api/products/:id` | - | `api/src/routes/productRoutes.ts`, `api/src/services/productService.ts`, `api/src/repositories/productRepository.ts` | `tests/api/products.test.ts` |
| REQ-009 | `POST /api/orders` | Cart | `api/src/routes/orderRoutes.ts`, `api/src/services/orderService.ts`, `api/src/repositories/orderRepository.ts`, `web/src/pages/CartPage.tsx` | `tests/api/orders.test.ts` |
| REQ-010 | `POST /api/orders`, `GET /api/orders/:id` | My orders | `api/src/services/orderService.ts`, `api/src/repositories/orderRepository.ts` | `tests/api/orders.test.ts` |
| REQ-011 | `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/pay`, `POST /api/orders/:id/cancel` | My orders | `api/src/routes/orderRoutes.ts`, `api/src/services/orderService.ts` | `tests/api/orders.test.ts` |
| REQ-012 | `POST /api/orders/:id/pay`, `PATCH /api/admin/orders/:id/status` | My orders, Admin orders | `shared/src/orderStatus.ts`, `api/src/services/orderService.ts`, `web/src/pages/MyOrdersPage.tsx`, `web/src/pages/AdminOrdersPage.tsx` | `tests/api/orders.test.ts` |
| REQ-013 | `POST /api/orders/:id/cancel`, `PATCH /api/admin/orders/:id/status` | My orders, Admin orders | `api/src/services/orderService.ts`, `api/src/repositories/productRepository.ts` | `tests/api/orders.test.ts` |
| REQ-014 | `GET /api/admin/orders` | Admin orders | `api/src/routes/adminRoutes.ts`, `api/src/services/orderService.ts`, `web/src/pages/AdminOrdersPage.tsx` | `tests/api/orders.test.ts` |
| REQ-015 | `POST /api/discounts/quote`, `POST /api/orders` | Cart | `api/src/routes/discountRoutes.ts`, `api/src/services/discountService.ts`, `web/src/pages/CartPage.tsx` | `tests/api/discounts.test.ts` |
| REQ-016 | `POST /api/discounts/quote`, `POST /api/orders` | Cart | `api/src/services/discountService.ts`, `api/src/repositories/discountRepository.ts` | `tests/api/discounts.test.ts` |
| REQ-017 | `POST /api/discounts/quote` | Cart | `web/src/pages/CartPage.tsx`, `web/src/cart/CartContext.tsx`, `web/src/cart/cartMath.ts` | `tests/web/cartPage.test.tsx`, `tests/web/cartMath.test.ts` |
| REQ-018 | all routes with a body or id | all forms | `api/src/validation.ts`, `api/src/errors.ts`, `api/src/middleware/errorHandler.ts` | `tests/api/products.test.ts` |
| REQ-019 | `GET /api/products`, `GET /api/orders`, `GET /api/admin/orders` | Products, My orders, Admin orders | `api/src/pagination.ts` | `tests/api/products.test.ts` |
| REQ-020 | `POST /api/auth/login` | - | `api/src/password.ts`, `api/src/db/seed.ts`, `api/src/services/authService.ts` | `tests/api/auth.test.ts` |

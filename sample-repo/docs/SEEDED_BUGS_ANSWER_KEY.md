# Seeded Bugs: Answer Key

Ground truth for evaluating tools. Exclude this file from the input of the tool under test.
Line numbers refer to the initial commit.

## BUG-001 -> REQ-005 (pagination metadata; API cause, web symptom)

- **Location:** `api/src/pagination.ts:35`
- **Root cause:** `totalPages` is rounded down, so a partially filled last page is not counted. `Pager`
  (`web/src/components/Pager.tsx`) trusts the value and disables **Next**. The same helper serves both order lists.
- **Fix:** `const totalPages = Math.max(1, Math.ceil(total / pageSize));`

## BUG-002 -> REQ-003 (missing authorization; API route layer)

- **Location:** `api/src/routes/productRoutes.ts:22`
- **Root cause:** `PATCH /api/products/:id` checks authentication only.
- **Fix:** `router.patch('/:id', requireAuth, requireAdmin, (req, res) => {`

## BUG-003 -> REQ-013 (state-dependent business logic; API service layer)

- **Location:** `api/src/services/orderService.ts:74`
- **Root cause:** Stock is released only when the cancelled order was `pending`; `paid` orders also hold stock.
  It affects the customer cancel route and the admin status route.
- **Fix:** `if (next === 'cancelled') {`

## BUG-004 -> REQ-015 (rounding; API service layer)

- **Location:** `api/src/services/discountService.ts:14-17` (the expression is on line 15)
- **Root cause:** The discount is rounded down per unit and then multiplied, instead of rounded once on the
  subtotal.
- **Fix:** `const discountCents = Math.round((subtotalCents * discount.percent) / 100);`

## BUG-005 -> REQ-017 (stale memoized value; web state layer)

- **Location:** `web/src/cart/CartContext.tsx:29`
- **Root cause:** The subtotal is memoized on `lines.length`, so a quantity change does not recompute it.
  `CartPage` shows it as subtotal and, without a quote, as total.
- **Fix:** `const subtotalCents = useMemo(() => cartSubtotal(lines), [lines]);`

# OrderDesk Bug Report

**Environment (all reports):** OrderDesk 1.0.0, Node.js 22, macOS, API at `http://127.0.0.1:4010`, web app at
`http://127.0.0.1:5183`, default seed data.

**Common setup:** restart the API before each report (`npm run dev:api`) so the data is fresh. For the API steps,
define this helper in the shell:

```sh
API=http://127.0.0.1:4010/api
login() {
  curl -s -X POST $API/auth/login -H 'Content-Type: application/json' \
    -d "{\"email\":\"$1@example.com\",\"password\":\"$1-demo-pass\"}" |
    node -pe 'JSON.parse(require("fs").readFileSync(0, "utf8")).token'
}
```

---

## BUG-001: Last products cannot be reached on the product screen

- **Severity:** Medium
- **Preconditions:** Seed data (12 products). No login needed.
- **Steps (UI):**
  1. Open `http://127.0.0.1:5183/products`.
  2. Click **Next** once.
- **Steps (API):**
  ```sh
  curl -s "$API/products?page=1&pageSize=5"
  ```
- **Expected:** 3 pages; "Cable Organizer" and "Footrest" are on page 3 (REQ-005).
- **Actual:** The screen says "Page 2 of 2" and **Next** is disabled. The API returns `"total":12` with
  `"totalPages":2`. With the default page size the API reports 1 page for 12 products.
- **Affected:** Products screen; `GET /api/products`
- **Suspected source:** `api/src/pagination.ts`

## BUG-002: A customer can change product prices

- **Severity:** Critical
- **Preconditions:** Logged in as customer `alice@example.com`.
- **Steps:**
  ```sh
  TOKEN=$(login alice)
  curl -s -i -X PATCH $API/products/1 -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' -d '{"priceCents":1}'
  curl -s $API/products/1
  ```
- **Expected:** 403 and the price stays 4999 (REQ-003).
- **Actual:** 200; "Mechanical Keyboard" now costs 1 cent for everyone.
- **Affected:** `PATCH /api/products/:id`
- **Suspected source:** `api/src/routes/productRoutes.ts`

## BUG-003: Stock is lost when a paid order is cancelled

- **Severity:** High
- **Preconditions:** Logged in as `alice@example.com`; "Wireless Mouse" (product 2) has 40 in stock.
- **Steps:**
  ```sh
  TOKEN=$(login alice)
  curl -s -X POST $API/orders -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' -d '{"items":[{"productId":2,"quantity":3}]}'
  curl -s -X POST $API/orders/1/pay -H "Authorization: Bearer $TOKEN"
  curl -s -X POST $API/orders/1/cancel -H "Authorization: Bearer $TOKEN"
  curl -s $API/products/2
  ```
- **Expected:** The order is `cancelled` and stock is back to 40 (REQ-013).
- **Actual:** The order is `cancelled` but stock stays at 37. Cancelling an unpaid order behaves correctly.
- **Affected:** `POST /api/orders/:id/cancel`; My orders screen
- **Suspected source:** `api/src/services/orderService.ts`

## BUG-004: Discount is a few cents short

- **Severity:** Medium
- **Preconditions:** Logged in as `alice@example.com`.
- **Steps:**
  ```sh
  TOKEN=$(login alice)
  curl -s -X POST $API/discounts/quote -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' \
    -d '{"items":[{"productId":1,"quantity":3}],"discountCode":"SAVE10"}'
  ```
- **Expected:** Subtotal 14997, discount 1500, total 13497 (REQ-015).
- **Actual:** Discount 1497, total 13500. The customer pays 3 cents too much, also on the placed order.
- **Affected:** `POST /api/discounts/quote`, `POST /api/orders`; Cart screen
- **Suspected source:** `api/src/services/discountService.ts`

## BUG-005: Cart total does not change with the quantity

- **Severity:** High
- **Preconditions:** Logged in as `alice@example.com`, empty cart.
- **Steps (UI):**
  1. On **Products**, click **Add to cart** for "Mechanical Keyboard".
  2. Open **Cart** from the navigation bar.
  3. Change the quantity from 1 to 3.
- **Expected:** Line amount, subtotal and total are all $149.97 (REQ-017).
- **Actual:** The line shows $149.97, but subtotal and total stay at $49.99. The placed order is charged
  $149.97, so the customer pays more than the screen showed.
- **Affected:** Cart screen
- **Suspected source:** `web/src/cart/CartContext.tsx`

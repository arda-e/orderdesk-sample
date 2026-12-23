# OrderDesk Requirements

Version 1.0. Priorities: **Must**, **Should**, **Could**. Amounts are in US dollars and are stored and exchanged
as whole cents.

## Accounts and access

### REQ-001 Login
The system shall let a registered user log in with e-mail and password and receive an access token.
Priority: Must
- Valid credentials return a token and the user's id, name, e-mail and role.
- A wrong e-mail or password returns 401 without saying which one was wrong.

### REQ-002 Authenticated access
The system shall require a valid token for quoting, ordering and every order operation.
Priority: Must
- A request without a token or with an unknown token returns 401.
- The product catalogue can be read without a token.

### REQ-003 Admin authorization
The system shall allow only users with the admin role to perform administrative operations: creating or changing
products, listing all orders and setting an order's status.
Priority: Must
- A customer who attempts any of these operations receives 403.
- A rejected attempt changes no data.

### REQ-004 Logout
The system shall invalidate the access token when the user logs out.
Priority: Should
- Logout returns 204.
- The same token is rejected with 401 afterwards.

## Product catalogue

### REQ-005 Product list
The system shall return the product catalogue page by page.
Priority: Must
- The response contains the items, the page number, the page size, the total item count and the total page count.
- The total page count is the total item count divided by the page size, rounded up, and at least 1.
- Every product can be reached by moving through the pages, both in the API and on the product screen.

### REQ-006 Product detail
The system shall return a single product with its name, price and available stock.
Priority: Should
- An existing product returns 200.
- An unknown product returns 404.

### REQ-007 Product creation
The system shall let an admin add a product.
Priority: Should
- Name, price (at least 1 cent) and stock (0 or more) are required.
- A successful creation returns 201 with the new product.

### REQ-008 Product maintenance
The system shall let an admin change a product's name, price or stock.
Priority: Must
- Only the supplied fields change.
- An unknown product returns 404.

## Orders

### REQ-009 Placing an order
The system shall let a customer place an order for one or more products and reserve the ordered stock.
Priority: Must
- A new order has status `pending` and returns 201.
- Stock of each ordered product decreases by the ordered quantity.
- If any quantity exceeds the stock, the request returns 409 and nothing is changed.

### REQ-010 Price snapshot
The system shall keep the unit price that applied when the order was placed.
Priority: Must
- A later price change does not alter existing orders.
- Each order line shows product name, unit price and quantity.

### REQ-011 Order privacy
The system shall show a customer only their own orders.
Priority: Must
- The order list contains only the caller's orders.
- Requesting, paying or cancelling another customer's order returns 404.

### REQ-012 Status lifecycle
The system shall move orders only along `pending -> paid -> shipped -> delivered`, and to `cancelled` from
`pending` or `paid`.
Priority: Must
- A customer can pay their own pending order.
- An admin can mark orders as shipped and delivered.
- Any other transition returns 409 and leaves the order unchanged.

### REQ-013 Cancellation
The system shall allow an order to be cancelled before it is shipped and shall return its items to stock.
Priority: Must
- Cancelling a `pending` or `paid` order sets the status to `cancelled`.
- After cancellation, the stock of every product in the order is increased by the ordered quantity.
- A `shipped` or `delivered` order cannot be cancelled.

### REQ-014 Admin order overview
The system shall let an admin list the orders of all customers.
Priority: Should
- The list is paginated, newest first.
- It can be filtered by status.

## Discounts

### REQ-015 Percentage discount
The system shall apply a percentage discount code to the order subtotal.
Priority: Must
- The discount is the percentage of the whole order subtotal, rounded once to the nearest cent (half up).
- Total = subtotal - discount.
- The quote shown before checkout equals the amounts stored on the order.

### REQ-016 Code validity
The system shall accept a discount code only if it exists, is active and its minimum subtotal is reached.
Priority: Must
- A subtotal equal to the minimum is accepted.
- An unknown, inactive or not yet eligible code returns 400 with a reason.
- At most one code applies to an order.

## Web application

### REQ-017 Cart
The system shall show the current cart contents and amounts to the customer before checkout.
Priority: Must
- Each line shows product, quantity and line amount; quantity is between 1 and the available stock.
- Subtotal and total reflect the current quantities immediately after any change.
- A discount shown for earlier cart contents is removed when the cart changes.

## Non-functional

### REQ-018 Input validation
The system shall validate every request body and identifier.
Priority: Must
- Invalid input returns 400 with a body of the form `{ "error": { "code", "message" } }`.
- Invalid input changes no data.

### REQ-019 Pagination limits
The system shall limit the size of list responses.
Priority: Should
- The default page size is 10 and the maximum is 50.
- A page or page size that is not a positive integer, or a page size above 50, returns 400.

### REQ-020 Password protection
The system shall protect stored passwords.
Priority: Must
- Passwords are stored only as salted hashes.
- No response contains a password or password hash.

import type { Order, OrderLine, OrderStatus } from '@orderdesk/shared';
import type { DatabaseSync } from 'node:sqlite';

export type NewOrder = Omit<Order, 'id'>;

export interface OrderFilter {
  customerId?: number;
  status?: OrderStatus;
}

const COLUMNS = `id, customer_id AS customerId, status, subtotal_cents AS subtotalCents,
  discount_cents AS discountCents, total_cents AS totalCents, discount_code AS discountCode,
  created_at AS createdAt`;

function whereClause({ customerId, status }: OrderFilter): { sql: string; params: (number | string)[] } {
  const conditions: string[] = [];
  const params: (number | string)[] = [];
  if (customerId !== undefined) {
    conditions.push('customer_id = ?');
    params.push(customerId);
  }
  if (status !== undefined) {
    conditions.push('status = ?');
    params.push(status);
  }
  return { sql: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', params };
}

export class OrderRepository {
  constructor(private readonly db: DatabaseSync) {}

  insert(order: NewOrder): number {
    const result = this.db
      .prepare(
        `INSERT INTO orders (customer_id, status, subtotal_cents, discount_cents, total_cents, discount_code, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        order.customerId,
        order.status,
        order.subtotalCents,
        order.discountCents,
        order.totalCents,
        order.discountCode,
        order.createdAt,
      );
    const id = Number(result.lastInsertRowid);
    const addLine = this.db.prepare(
      'INSERT INTO order_lines (order_id, product_id, product_name, unit_price_cents, quantity) VALUES (?, ?, ?, ?, ?)',
    );
    for (const line of order.lines) {
      addLine.run(id, line.productId, line.productName, line.unitPriceCents, line.quantity);
    }
    return id;
  }

  findById(id: number): Order | undefined {
    const row = this.db.prepare(`SELECT ${COLUMNS} FROM orders WHERE id = ?`).get(id) as
      | Omit<Order, 'lines'>
      | undefined;
    return row && this.withLines(row);
  }

  list(filter: OrderFilter, limit: number, offset: number): Order[] {
    const { sql, params } = whereClause(filter);
    const rows = this.db
      .prepare(`SELECT ${COLUMNS} FROM orders ${sql} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as unknown as Omit<Order, 'lines'>[];
    return rows.map((row) => this.withLines(row));
  }

  count(filter: OrderFilter): number {
    const { sql, params } = whereClause(filter);
    const row = this.db.prepare(`SELECT COUNT(*) AS count FROM orders ${sql}`).get(...params) as { count: number };
    return row.count;
  }

  updateStatus(id: number, status: OrderStatus): void {
    this.db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  }

  private withLines(row: Omit<Order, 'lines'>): Order {
    const lines = this.db
      .prepare(
        `SELECT product_id AS productId, product_name AS productName, unit_price_cents AS unitPriceCents, quantity
         FROM order_lines WHERE order_id = ?`,
      )
      .all(row.id) as unknown as OrderLine[];
    return { ...row, lines: lines.map((line) => ({ ...line })) };
  }
}

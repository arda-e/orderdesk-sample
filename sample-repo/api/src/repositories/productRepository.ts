import type { Product, ProductInput } from '@orderdesk/shared';
import type { DatabaseSync } from 'node:sqlite';

const COLUMNS = 'id, name, price_cents AS priceCents, stock';

export class ProductRepository {
  constructor(private readonly db: DatabaseSync) {}

  list(limit: number, offset: number): Product[] {
    const rows = this.db
      .prepare(`SELECT ${COLUMNS} FROM products ORDER BY id LIMIT ? OFFSET ?`)
      .all(limit, offset) as unknown as Product[];
    return rows.map((row) => ({ ...row }));
  }

  count(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number };
    return row.count;
  }

  findById(id: number): Product | undefined {
    const row = this.db.prepare(`SELECT ${COLUMNS} FROM products WHERE id = ?`).get(id) as Product | undefined;
    return row && { ...row };
  }

  insert(input: ProductInput): number {
    const result = this.db
      .prepare('INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)')
      .run(input.name, input.priceCents, input.stock);
    return Number(result.lastInsertRowid);
  }

  update(product: Product): void {
    this.db
      .prepare('UPDATE products SET name = ?, price_cents = ?, stock = ? WHERE id = ?')
      .run(product.name, product.priceCents, product.stock, product.id);
  }

  adjustStock(id: number, delta: number): void {
    this.db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(delta, id);
  }
}

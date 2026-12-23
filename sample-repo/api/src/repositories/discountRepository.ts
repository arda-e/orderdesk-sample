import type { DatabaseSync } from 'node:sqlite';

export interface DiscountCode {
  code: string;
  percent: number;
  minSubtotalCents: number;
  active: boolean;
}

interface DiscountRow {
  code: string;
  percent: number;
  min_subtotal_cents: number;
  active: number;
}

export class DiscountRepository {
  constructor(private readonly db: DatabaseSync) {}

  findByCode(code: string): DiscountCode | undefined {
    const row = this.db.prepare('SELECT * FROM discount_codes WHERE code = ?').get(code.toUpperCase()) as
      | DiscountRow
      | undefined;
    return (
      row && {
        code: row.code,
        percent: row.percent,
        minSubtotalCents: row.min_subtotal_cents,
        active: row.active === 1,
      }
    );
  }
}

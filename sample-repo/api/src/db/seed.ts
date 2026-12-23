import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../password';

// Demo accounts for local use only.
const USERS = [
  ['admin@example.com', 'Ada Admin', 'admin', 'admin-demo-pass'],
  ['alice@example.com', 'Alice Sample', 'customer', 'alice-demo-pass'],
  ['bob@example.com', 'Bob Sample', 'customer', 'bob-demo-pass'],
] as const;

const PRODUCTS = [
  ['Mechanical Keyboard', 4999, 25],
  ['Wireless Mouse', 2500, 40],
  ['USB-C Hub', 3495, 30],
  ['Laptop Stand', 4200, 15],
  ['Webcam', 5999, 12],
  ['Desk Lamp', 1999, 50],
  ['Notebook Set', 899, 100],
  ['Gel Pens', 649, 120],
  ['Monitor Arm', 8900, 8],
  ['Headphones', 12900, 10],
  ['Cable Organizer', 799, 75],
  ['Footrest', 3150, 5],
] as const;

const DISCOUNT_CODES = [
  ['SAVE10', 10, 0, 1],
  ['SPRING25', 25, 10000, 1],
  ['OLD5', 5, 0, 0],
] as const;

export function seedDatabase(db: DatabaseSync): void {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  if (count > 0) return;

  const addUser = db.prepare('INSERT INTO users (email, name, role, password_hash) VALUES (?, ?, ?, ?)');
  for (const [email, name, role, password] of USERS) {
    addUser.run(email, name, role, hashPassword(password));
  }

  const addProduct = db.prepare('INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)');
  for (const product of PRODUCTS) {
    addProduct.run(...product);
  }

  const addCode = db.prepare(
    'INSERT INTO discount_codes (code, percent, min_subtotal_cents, active) VALUES (?, ?, ?, ?)',
  );
  for (const code of DISCOUNT_CODES) {
    addCode.run(...code);
  }
}

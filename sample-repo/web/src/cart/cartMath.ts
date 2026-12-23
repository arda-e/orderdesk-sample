import type { Product } from '@orderdesk/shared';

export interface CartLine {
  product: Product;
  quantity: number;
}

export function addLine(lines: CartLine[], product: Product): CartLine[] {
  const existing = lines.find((line) => line.product.id === product.id);
  if (!existing) return [...lines, { product, quantity: 1 }];
  return setQuantity(lines, product.id, existing.quantity + 1);
}

export function setQuantity(lines: CartLine[], productId: number, quantity: number): CartLine[] {
  return lines.map((line) =>
    line.product.id === productId
      ? { ...line, quantity: Math.min(Math.max(1, quantity), line.product.stock) }
      : line,
  );
}

export function removeLine(lines: CartLine[], productId: number): CartLine[] {
  return lines.filter((line) => line.product.id !== productId);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);
}

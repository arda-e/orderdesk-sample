import { describe, expect, it } from 'vitest';
import { addLine, cartSubtotal, removeLine, setQuantity } from '../../web/src/cart/cartMath';

const mouse = { id: 2, name: 'Wireless Mouse', priceCents: 2500, stock: 3 };

describe('cart math', () => {
  it('increments the quantity when the same product is added again', () => {
    const lines = addLine(addLine([], mouse), mouse);
    expect(lines).toEqual([{ product: mouse, quantity: 2 }]);
    expect(cartSubtotal(lines)).toBe(5000);
  });

  it('keeps the quantity between one and the available stock', () => {
    const lines = addLine([], mouse);
    expect(setQuantity(lines, mouse.id, 0)[0].quantity).toBe(1);
    expect(setQuantity(lines, mouse.id, 99)[0].quantity).toBe(3);
  });

  it('removes a line', () => {
    expect(removeLine(addLine([], mouse), mouse.id)).toEqual([]);
  });
});

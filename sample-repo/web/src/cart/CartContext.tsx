import type { Product } from '@orderdesk/shared';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { addLine, cartSubtotal, removeLine, setQuantity, type CartLine } from './cartMath';

interface CartState {
  lines: CartLine[];
  itemCount: number;
  subtotalCents: number;
  add: (product: Product) => void;
  changeQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const add = useCallback((product: Product) => setLines((current) => addLine(current, product)), []);
  const changeQuantity = useCallback(
    (productId: number, quantity: number) => setLines((current) => setQuantity(current, productId, quantity)),
    [],
  );
  const remove = useCallback((productId: number) => setLines((current) => removeLine(current, productId)), []);
  const clear = useCallback(() => setLines([]), []);

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotalCents = useMemo(() => cartSubtotal(lines), [lines.length]);

  return (
    <CartContext.Provider value={{ lines, itemCount, subtotalCents, add, changeQuantity, remove, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartState {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}

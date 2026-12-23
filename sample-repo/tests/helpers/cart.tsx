import type { Product } from '@orderdesk/shared';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../web/src/auth/AuthContext';
import { CartProvider, useCart } from '../../web/src/cart/CartContext';
import { CartPage } from '../../web/src/pages/CartPage';

export const keyboard: Product = { id: 1, name: 'Mechanical Keyboard', priceCents: 4999, stock: 25 };

function AddButton() {
  const { add } = useCart();
  return <button onClick={() => add(keyboard)}>add keyboard</button>;
}

export function renderCartWithKeyboard(): void {
  render(
    <MemoryRouter>
      <AuthProvider>
        <CartProvider>
          <AddButton />
          <CartPage />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText('add keyboard'));
}

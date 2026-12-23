// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderCartWithKeyboard } from '../helpers/cart';

describe('cart page', () => {
  afterEach(cleanup);

  it('shows the totals of the added product', () => {
    renderCartWithKeyboard();
    expect(screen.getByTestId('subtotal').textContent).toBe('$49.99');
    expect(screen.getByTestId('total').textContent).toBe('$49.99');
  });

  it('shows an empty cart after the only line is removed', () => {
    renderCartWithKeyboard();
    fireEvent.click(screen.getByText('Remove'));
    expect(screen.getByText('Your cart is empty.')).toBeTruthy();
  });
});

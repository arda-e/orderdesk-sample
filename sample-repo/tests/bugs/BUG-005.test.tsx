// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { renderCartWithKeyboard } from '../helpers/cart';

afterEach(cleanup);

it('BUG-005: cart subtotal and total follow a quantity change', () => {
  renderCartWithKeyboard();
  fireEvent.change(screen.getByLabelText('Quantity of Mechanical Keyboard'), { target: { value: '3' } });
  expect(screen.getByTestId('subtotal').textContent).toBe('$149.97');
  expect(screen.getByTestId('total').textContent).toBe('$149.97');
});

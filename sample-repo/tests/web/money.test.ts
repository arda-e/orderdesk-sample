import { formatMoney } from '@orderdesk/shared';
import { describe, expect, it } from 'vitest';

describe('formatMoney', () => {
  it.each([
    [0, '$0.00'],
    [4999, '$49.99'],
    [123450, '$1,234.50'],
    [123456789, '$1,234,567.89'],
  ])('shows %i cents as %s', (cents, text) => {
    expect(formatMoney(cents)).toBe(text);
  });
});

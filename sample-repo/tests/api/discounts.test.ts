import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startApi, type TestApi } from '../helpers/api';

describe('discount codes', () => {
  let api: TestApi;
  let alice: string;
  beforeEach(async () => {
    api = await startApi();
    alice = await api.login('alice');
  });
  afterEach(() => api.close());

  const quote = (discountCode: string, quantity = 2) =>
    api.call('POST', '/api/discounts/quote', {
      token: alice,
      body: { items: [{ productId: 2, quantity }], discountCode },
    });

  it('applies a percentage discount', async () => {
    const { body } = await quote('SAVE10');
    expect(body).toEqual({ subtotalCents: 5000, discountCents: 500, totalCents: 4500, discountCode: 'SAVE10' });
  });

  it('accepts a code at exactly its minimum subtotal', async () => {
    expect((await quote('SPRING25', 4)).body.discountCents).toBe(2500);
  });

  it('rejects a code below its minimum subtotal', async () => {
    expect((await quote('SPRING25', 3)).status).toBe(400);
  });

  it('rejects unknown and inactive codes', async () => {
    expect((await quote('NOPE')).status).toBe(400);
    expect((await quote('OLD5')).status).toBe(400);
  });
});

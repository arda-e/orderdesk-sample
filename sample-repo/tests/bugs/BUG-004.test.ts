import { expect, it } from 'vitest';
import { startApi } from '../helpers/api';

it('BUG-004: the discount is rounded once, on the order subtotal', async () => {
  const api = await startApi();
  try {
    const token = await api.login('alice');
    const { body } = await api.call('POST', '/api/discounts/quote', {
      token,
      body: { items: [{ productId: 1, quantity: 3 }], discountCode: 'SAVE10' },
    });
    expect(body).toMatchObject({ subtotalCents: 14997, discountCents: 1500, totalCents: 13497 });
  } finally {
    await api.close();
  }
});

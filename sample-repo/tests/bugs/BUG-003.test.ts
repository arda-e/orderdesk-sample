import { expect, it } from 'vitest';
import { startApi } from '../helpers/api';

it('BUG-003: cancelling a paid order restores stock', async () => {
  const api = await startApi();
  try {
    const token = await api.login('alice');
    const { body } = await api.call('POST', '/api/orders', {
      token,
      body: { items: [{ productId: 2, quantity: 3 }] },
    });
    await api.call('POST', `/api/orders/${body.id}/pay`, { token });
    await api.call('POST', `/api/orders/${body.id}/cancel`, { token });
    expect((await api.call('GET', '/api/products/2')).body.stock).toBe(40);
  } finally {
    await api.close();
  }
});

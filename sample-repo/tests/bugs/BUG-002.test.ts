import { expect, it } from 'vitest';
import { startApi } from '../helpers/api';

it('BUG-002: a customer cannot update a product', async () => {
  const api = await startApi();
  try {
    const token = await api.login('alice');
    const response = await api.call('PATCH', '/api/products/1', { token, body: { priceCents: 1 } });
    expect(response.status).toBe(403);
    expect((await api.call('GET', '/api/products/1')).body.priceCents).toBe(4999);
  } finally {
    await api.close();
  }
});

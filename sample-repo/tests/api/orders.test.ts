import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startApi, type TestApi } from '../helpers/api';

describe('orders', () => {
  let api: TestApi;
  let alice: string;
  beforeEach(async () => {
    api = await startApi();
    alice = await api.login('alice');
  });
  afterEach(() => api.close());

  const order = (quantity: number, productId = 2) =>
    api.call('POST', '/api/orders', { token: alice, body: { items: [{ productId, quantity }] } });

  const stockOf = async (productId: number) => (await api.call('GET', `/api/products/${productId}`)).body.stock;

  it('places a pending order and reserves stock', async () => {
    const response = await order(3);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ status: 'pending', totalCents: 7500 });
    expect(await stockOf(2)).toBe(37);
  });

  it('refuses to order more than the stock', async () => {
    expect((await order(6, 12)).status).toBe(409);
    expect(await stockOf(12)).toBe(5);
  });

  it('keeps the ordered price when the product price changes', async () => {
    const { body } = await order(1);
    const admin = await api.login('admin');
    await api.call('PATCH', '/api/products/2', { token: admin, body: { priceCents: 9999 } });
    const stored = await api.call('GET', `/api/orders/${body.id}`, { token: alice });
    expect(stored.body.lines[0].unitPriceCents).toBe(2500);
  });

  it('hides another customer’s order', async () => {
    const { body } = await order(1);
    const bob = await api.login('bob');
    expect((await api.call('GET', `/api/orders/${body.id}`, { token: bob })).status).toBe(404);
  });

  it('restores stock when a pending order is cancelled', async () => {
    const { body } = await order(2);
    const cancelled = await api.call('POST', `/api/orders/${body.id}/cancel`, { token: alice });
    expect(cancelled.body.status).toBe('cancelled');
    expect(await stockOf(2)).toBe(40);
  });

  it('follows the status lifecycle and rejects illegal transitions', async () => {
    const { body } = await order(1);
    const admin = await api.login('admin');
    const setStatus = (status: string) =>
      api.call('PATCH', `/api/admin/orders/${body.id}/status`, { token: admin, body: { status } });

    expect((await setStatus('shipped')).status).toBe(409);
    expect((await api.call('POST', `/api/orders/${body.id}/pay`, { token: alice })).status).toBe(200);
    expect((await setStatus('shipped')).status).toBe(200);
    expect((await api.call('POST', `/api/orders/${body.id}/cancel`, { token: alice })).status).toBe(409);
    expect((await setStatus('delivered')).body.status).toBe('delivered');
  });

  it('lets an admin filter all orders by status', async () => {
    await order(1);
    const admin = await api.login('admin');
    expect((await api.call('GET', '/api/admin/orders?status=pending', { token: admin })).body.total).toBe(1);
    expect((await api.call('GET', '/api/admin/orders?status=paid', { token: admin })).body.total).toBe(0);
  });
});

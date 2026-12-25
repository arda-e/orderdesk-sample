import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startApi, type TestApi } from '../helpers/api';

describe('products', () => {
  let api: TestApi;
  beforeEach(async () => {
    api = await startApi();
  });
  afterEach(() => api.close());

  it('returns the requested page', async () => {
    const { body } = await api.call('GET', '/api/products?page=2&pageSize=5');
    expect(body.items.map((item: { id: number }) => item.id)).toEqual([6, 7, 8, 9, 10]);
    expect(body).toMatchObject({ page: 2, pageSize: 5, total: 12 });
  });

  it('rejects a page size above the limit', async () => {
    expect((await api.call('GET', '/api/products?pageSize=51')).status).toBe(400);
  });

  it.each(['1e1', '0x10', '1.0', '%201', '0', '-1', '99999999999999999999'])('rejects %s as a page', async (page) => {
    expect((await api.call('GET', `/api/products?page=${page}`)).status).toBe(400);
  });

  it('returns 404 for an unknown product', async () => {
    expect((await api.call('GET', '/api/products/999')).status).toBe(404);
  });

  it.each(['1e1', '0x10', '1.0', '%201', '0', '-1', '99999999999999999999'])('rejects %s as an id', async (id) => {
    expect((await api.call('GET', `/api/products/${id}`)).status).toBe(400);
  });

  it('lets an admin create and update a product', async () => {
    const token = await api.login('admin');
    const created = await api.call('POST', '/api/products', {
      token,
      body: { name: 'Stapler', priceCents: 1200, stock: 4 },
    });
    expect(created.status).toBe(201);
    const updated = await api.call('PATCH', `/api/products/${created.body.id}`, { token, body: { stock: 9 } });
    expect(updated.body).toMatchObject({ name: 'Stapler', stock: 9 });
  });

  it('forbids a customer from creating a product', async () => {
    const token = await api.login('alice');
    const response = await api.call('POST', '/api/products', {
      token,
      body: { name: 'Stapler', priceCents: 1200, stock: 4 },
    });
    expect(response.status).toBe(403);
  });

  it('rejects invalid product input', async () => {
    const token = await api.login('admin');
    const response = await api.call('POST', '/api/products', {
      token,
      body: { name: '', priceCents: -1, stock: 1 },
    });
    expect(response.status).toBe(400);
  });
});

import { expect, it } from 'vitest';
import { startApi } from '../helpers/api';

it('BUG-001: totalPages covers the last, partially filled page', async () => {
  const api = await startApi();
  try {
    const { body } = await api.call('GET', '/api/products?page=1&pageSize=5');
    expect(body.total).toBe(12);
    expect(body.totalPages).toBe(3);
  } finally {
    await api.close();
  }
});

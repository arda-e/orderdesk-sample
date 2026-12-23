import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startApi, type TestApi } from '../helpers/api';

describe('authentication', () => {
  let api: TestApi;
  beforeEach(async () => {
    api = await startApi();
  });
  afterEach(() => api.close());

  it('returns a token and a user without password data', async () => {
    const response = await api.call('POST', '/api/auth/login', {
      body: { email: 'alice@example.com', password: 'alice-demo-pass' },
    });
    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(Object.keys(response.body.user).sort()).toEqual(['email', 'id', 'name', 'role']);
  });

  it('rejects a wrong password', async () => {
    const response = await api.call('POST', '/api/auth/login', {
      body: { email: 'alice@example.com', password: 'nope' },
    });
    expect(response.status).toBe(401);
  });

  it('requires a token for orders', async () => {
    expect((await api.call('GET', '/api/orders')).status).toBe(401);
  });

  it('invalidates the token on logout', async () => {
    const token = await api.login('alice');
    expect((await api.call('POST', '/api/auth/logout', { token })).status).toBe(204);
    expect((await api.call('GET', '/api/orders', { token })).status).toBe(401);
  });

  it('forbids customers on admin order routes', async () => {
    const token = await api.login('alice');
    expect((await api.call('GET', '/api/admin/orders', { token })).status).toBe(403);
  });
});

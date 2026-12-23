import type { AddressInfo } from 'node:net';
import { createApp } from '../../api/src/app';
import { openDatabase } from '../../api/src/db/database';
import { seedDatabase } from '../../api/src/db/seed';

export interface TestResponse {
  status: number;
  body: any;
}

export interface TestApi {
  call: (method: string, path: string, options?: { token?: string; body?: unknown }) => Promise<TestResponse>;
  login: (who: 'admin' | 'alice' | 'bob') => Promise<string>;
  close: () => Promise<void>;
}

export async function startApi(): Promise<TestApi> {
  const db = openDatabase(':memory:');
  seedDatabase(db);
  const server = createApp(db).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const call: TestApi['call'] = async (method, path, { token, body } = {}) => {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(`${base}${path}`, { method, headers, body: JSON.stringify(body) });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null };
  };

  return {
    call,
    login: async (who) => {
      const credentials = { email: `${who}@example.com`, password: `${who}-demo-pass` };
      return (await call('POST', '/api/auth/login', { body: credentials })).body.token;
    },
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

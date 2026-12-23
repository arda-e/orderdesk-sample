import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const apiPort = process.env.API_PORT ?? '4010';
const webPort = Number(process.env.WEB_PORT ?? 5183);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: webPort,
    proxy: { '/api': `http://127.0.0.1:${apiPort}` },
  },
  preview: {
    host: '127.0.0.1',
    port: webPort,
    proxy: { '/api': `http://127.0.0.1:${apiPort}` },
  },
});

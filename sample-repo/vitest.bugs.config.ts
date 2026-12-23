import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    include: ['tests/bugs/**/*.test.{ts,tsx}'],
  },
});

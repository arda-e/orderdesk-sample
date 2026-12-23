import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    include: ['tests/api/**/*.test.ts', 'tests/web/**/*.test.{ts,tsx}'],
  },
});

import path from 'path';
import { defineConfig } from 'vitest/config';

const raiz = path.resolve(__dirname, '../../..');

export default defineConfig({
  root: raiz,
  resolve: {
    alias: { '@': raiz },
  },
  test: {
    include: ['tests/squads/qa-5/unit/**/*.test.ts'],
  },
});
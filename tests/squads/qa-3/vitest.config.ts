import path from 'path';
import { defineConfig } from 'vitest/config';

const rootDir = path.resolve(__dirname, '../../..');

export default defineConfig({
  root: rootDir,
  resolve: {
    alias: { '@': rootDir },
  },
  test: {
    include: ['tests/squads/qa-3/unit/**/*.test.ts'],
  },
});

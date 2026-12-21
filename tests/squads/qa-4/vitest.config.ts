import { defineConfig } from 'vitest/config';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../../..');

export default defineConfig({
  root: repoRoot,
  resolve: {
    alias: {
      '@': repoRoot,
    },
  },
  test: {
    include: ['tests/squads/qa-4/unit/**/*.{test,spec}.ts', 'tests/squads/qa-4/api/**/*.test.ts'],
    environment: 'jsdom',
    globals: true,
    reporters: ['default'],
  },
});
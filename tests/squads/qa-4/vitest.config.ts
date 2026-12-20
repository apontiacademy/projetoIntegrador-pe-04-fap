sprint-4/qa-4/ci-gate-relatorio-executivo-fabiano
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
    include: ['tests/squads/qa-4/unit/**/*.{test,spec}.ts'],
    environment: 'node',
    pool: 'vmThreads',
    globals: true,
    reporters: ['default'],

import path from 'path';
import { defineConfig } from 'vitest/config';

const rootDir = path.resolve(__dirname, '../../..');

export default defineConfig({
  root: rootDir,
  resolve: {
    alias: {
      '@': rootDir,
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/squads/qa-4/unit/**/*.{test,spec}.ts'],
    reporters: ['verbose'],
  },
});

/**
 * Configuração Vitest exclusiva do squad QA-2 (isolada do vite.config.ts para não conflitar com outros squads).
 * Rodar com: npm run test:qa-2
 */
import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: path.resolve(__dirname, '../../..'),
  test: {
    include: ['tests/squads/qa-2/unit/**/*.test.ts'],
    environment: 'node',
    passWithNoTests: true,
  },
});

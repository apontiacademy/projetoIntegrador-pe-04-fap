import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'playwright/test';

const squadDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(squadDir, '../../..');

const appOrigins = [
  'https://lab.gastrocore.cesic.com.br',
  'https://hml.gastrocore.cesic.com.br',
];
const baseURL = process.env.QA3_WEB_URL ?? appOrigins[0];
// Cada camada (api/e2e) grava em pasta própria para o CI não sobrescrever evidências.
const layer = process.env.QA3_LAYER ?? 'local';

if (!appOrigins.includes(baseURL)) {
  throw new Error('QA3_WEB_URL deve ser uma origem oficial do Lab/HML.');
}

export default defineConfig({
  testDir: '.',
  // Evidências fora do Git (test-results/ e playwright-report/ estão no .gitignore).
  outputDir: path.join(repoRoot, 'test-results/qa-3', layer),
  workers: 1,
  timeout: 45_000,
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { outputFolder: path.join(repoRoot, 'playwright-report/qa-3', layer), open: 'never' }],
  ],
  use: {
    baseURL,
    browserName: 'chromium',
    locale: 'pt-BR',
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'api', testMatch: ['api/**/*.spec.ts'] },
    { name: 'e2e', testMatch: ['e2e/**/*.spec.ts'] },
  ],
});

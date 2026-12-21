import { defineConfig } from 'playwright/test';

const baseURL = process.env.QA3_WEB_URL ?? 'https://lab.gastrocore.cesic.com.br';
const labOrigins = ['https://lab.gastrocore.cesic.com.br', 'https://hml.gastrocore.cesic.com.br'];

if (!labOrigins.includes(baseURL)) throw new Error('Use somente o Lab/HML oficial.');

export default defineConfig({
  testDir: './e2e',
  testMatch: ['negative-rdc216.spec.ts', 'rbac-security.spec.ts'],
  workers: 1,
  timeout: 60_000,
  reporter: 'list',
  outputDir: './node_modules/.cache/playwright-sprint3-results',
  use: { baseURL, browserName: 'chromium', locale: 'pt-BR', serviceWorkers: 'block',
    viewport: { width: 1440, height: 900 }, screenshot: 'only-on-failure', trace: 'off' },
});

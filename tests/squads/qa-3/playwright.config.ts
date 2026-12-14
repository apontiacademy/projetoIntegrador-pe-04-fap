import { defineConfig } from '@playwright/test';

const appOrigins = [
  'https://lab.gastrocore.cesic.com.br',
  'https://hml.gastrocore.cesic.com.br',
];
const baseURL = process.env.QA3_WEB_URL ?? appOrigins[0];

if (!appOrigins.includes(baseURL)) {
  throw new Error('QA3_WEB_URL deve ser uma origem oficial do Lab/HML.');
}

export default defineConfig({
  testDir: '.',
  testMatch: ['api/**/*.spec.ts', 'e2e/**/*.spec.ts'],
  outputDir: './node_modules/.cache/playwright-results',
  workers: 1,
  timeout: 45_000,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    locale: 'pt-BR',
    serviceWorkers: 'block',
    trace: 'off',
  },
});

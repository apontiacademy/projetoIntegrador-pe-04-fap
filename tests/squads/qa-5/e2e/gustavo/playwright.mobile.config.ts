import { defineConfig } from 'playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'gustavo-mobile-responsive.spec.ts',

  timeout: 60000,
  expect: {
    timeout: 15000,
  },

  fullyParallel: false,
  workers: 1,
  retries: 0,

  reporter: 'list',

  outputDir: './test-results',

  use: {
    baseURL:
      process.env.E2E_BASE_URL ||
      'https://lab.gastrocore.cesic.com.br',

    headless: true,
    viewport: {
      width: 390,
      height: 844,
    },
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
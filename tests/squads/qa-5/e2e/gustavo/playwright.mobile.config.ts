
import path from 'node:path';
import { defineConfig } from 'playwright/test';

const baseURL =
  process.env.E2E_BASE_URL ||
  'https://lab.gastrocore.cesic.com.br';

const url = new URL(baseURL);

const allowedHosts = [
  'lab.gastrocore.cesic.com.br',
  'localhost',
  '127.0.0.1',
];

if (!allowedHosts.includes(url.hostname)) {
  throw new Error(
    `Host não autorizado para testes E2E: ${url.hostname}`
  );
}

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

  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: path.resolve(
          process.cwd(),
          'playwright-report/gustavo-mobile'
        ),
        open: 'never',
      },
    ],
  ],

  outputDir: path.resolve(
    process.cwd(),
    'test-results/gustavo-mobile'
  ),

  use: {
    baseURL,

    headless: true,

    viewport: {
      width: 390,
      height: 844,
    },

    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',

    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
});

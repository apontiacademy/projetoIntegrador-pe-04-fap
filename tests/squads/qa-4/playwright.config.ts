import { defineConfig, devices } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../../..');

for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(repoRoot, envFile);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf-8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex > 0) {
        const key = trimmed.slice(0, eqIndex).trim();
        const value = trimmed
          .slice(eqIndex + 1)
          .trim()
          .replace(/^['"]|['"]$/g, '');
        if (value && !process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  }
}

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ||
  process.env.LAB_BASE_URL ||
  'https://hml.gastrocore.cesic.com.br';

export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/qa-4-sprint4', open: 'never' }],
  ],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'api-postgrest-15-tabelas',
      testMatch: ['api/**/*.spec.ts'],
    },
    {
      name: 'e2e-regressao-desktop',
      testMatch: ['e2e/**/*.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 820 },
      },
    },
    {
      name: 'e2e-regressao-mobile-390x844',
      testMatch: ['e2e/*rbac-pin-responsividade.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});

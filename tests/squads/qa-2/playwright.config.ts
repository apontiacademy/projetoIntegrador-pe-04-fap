import { defineConfig, devices } from 'playwright/test';

const LAB_BASE_URL = process.env.LAB_BASE_URL || 'https://lab.gastrocore.cesic.com.br';

export default defineConfig({
  testDir: '.',
  testMatch: ['e2e/**/*.spec.ts', 'api/**/*.spec.ts'],
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: '../../../test-results/qa-2-playwright', open: 'never' }]],
  use: {
    baseURL: LAB_BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
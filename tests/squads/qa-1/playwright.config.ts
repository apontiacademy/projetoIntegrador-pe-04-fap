/**
 * Playwright do squad QA-1 (isolado da raiz). Rodar a partir da raiz do repositório:
 *   npx playwright test --config tests/squads/qa-1/playwright.config.ts
 *   npx playwright test --config tests/squads/qa-1/playwright.config.ts --project=api   (ou e2e)
 */
import { defineConfig } from 'playwright/test';

const emCI = Boolean(process.env.CI);

export default defineConfig({
  outputDir: './test-results',
  // Um teste por vez: o Lab é compartilhado com os outros squads.
  workers: 1,
  forbidOnly: emCI,
  retries: emCI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { outputFolder: './playwright-report', open: 'never' }]],
  use: {
    // Gravados também quando o teste passa: são as evidências da entrega.
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testDir: './api' },
    { name: 'e2e', testDir: './e2e' },
  ],
});

import { test as base, expect } from '@playwright/test';
import { CheckoutPage } from '../pages/CheckoutPage';
import { createSprint2Mass } from '../masses/checkout.mass';

export interface AuthSessionCredentials {
  managerEmail: string;
  managerPassword: string;
  chefPin: string;
}

export interface Qa4Fixtures {
  checkoutPage: CheckoutPage;
  authenticatedManagerPage: CheckoutPage;
  authenticatedKdsPage: CheckoutPage;
  credentials: AuthSessionCredentials;
  mass: ReturnType<typeof createSprint2Mass>;
}

/**
 * Lê credenciais e PINs exclusivamente de variáveis de ambiente locais/CI,
 * sem embutir senhas, chaves ou PINs literais no código fonte.
 */
const readEnvCredentials = (): AuthSessionCredentials => {
  return {
    managerEmail: process.env.QA_MANAGER_EMAIL || '',
    managerPassword: process.env.QA_MANAGER_PASSWORD || '',
    chefPin: process.env.QA_CHEF_PIN || '',
  };
};

export const test = base.extend<Qa4Fixtures>({
  credentials: async ({}, use) => {
    await use(readEnvCredentials());
  },

  mass: async ({}, use) => {
    await use(createSprint2Mass());
  },

  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await use(checkoutPage);
  },

  authenticatedManagerPage: async ({ page, credentials }, use) => {
    test.skip(
      !credentials.managerEmail || !credentials.managerPassword,
      'Defina QA_MANAGER_EMAIL e QA_MANAGER_PASSWORD no .env.local (a partir de tests/squads/qa-4/.env.example) ou nos Secrets do CI'
    );
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.loginWithEmail(credentials.managerEmail, credentials.managerPassword);
    await expect(page.locator('body')).toBeVisible();
    await use(checkoutPage);
    await page.context().clearCookies();
  },

  authenticatedKdsPage: async ({ page, credentials }, use) => {
    test.skip(
      !credentials.chefPin,
      'Defina QA_CHEF_PIN no .env.local (a partir de tests/squads/qa-4/.env.example) ou nos Secrets do CI'
    );
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.loginWithPin(credentials.chefPin);
    await expect(page.locator('body')).toBeVisible();
    await use(checkoutPage);
    await page.context().clearCookies();
  },
});

export { expect };

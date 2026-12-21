import { test as base, expect, APIRequestContext } from '@playwright/test';
import {
  buildPostgRestHeaders,
  getQa4Config,
  Qa4RuntimeConfig,
} from '../helpers/sprint4-env.helper';
import { CheckoutPage } from '../pages/Sprint4CheckoutPage';

export interface Qa4Fixtures {
  config: Qa4RuntimeConfig;
  restContext: APIRequestContext;
  restBaseUrl: string;
  checkoutPage: CheckoutPage;
  loginAsManager: () => Promise<void>;
  loginAsChefPin: () => Promise<void>;
  loginAsAttendantPin: () => Promise<void>;
}

export const test = base.extend<Qa4Fixtures>({
  config: async ({}, use) => {
    await use(getQa4Config());
  },

  restBaseUrl: async ({ config }, use) => {
    expect(config.supabaseUrl, 'SUPABASE_URL deve estar configurada no ambiente').toBeTruthy();
    await use(`${config.supabaseUrl}/rest/v1`);
  },

  restContext: async ({ playwright, config }, use) => {
    expect(
      config.supabaseAnonKey,
      'SUPABASE_ANON_KEY deve estar configurada no ambiente',
    ).toBeTruthy();
    const ctx = await playwright.request.newContext({
      extraHTTPHeaders: buildPostgRestHeaders(config.supabaseAnonKey),
    });
    await use(ctx);
    await ctx.dispose();
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  loginAsManager: async ({ checkoutPage, config }, use) => {
    await use(async () => {
      await checkoutPage.openApp('/');
      await checkoutPage.resetClientSession();
      await checkoutPage.openApp('/');
      await checkoutPage.loginWithEmail(config.managerEmail, config.managerPassword);
    });
  },

  loginAsChefPin: async ({ checkoutPage, config }, use) => {
    await use(async () => {
      await checkoutPage.openApp(config.labBaseUrl);
      await checkoutPage.resetClientSession();
      await checkoutPage.openApp(config.labBaseUrl);
      await checkoutPage.enterPin(config.chefPin);
    });
  },

  loginAsAttendantPin: async ({ checkoutPage, config }, use) => {
    await use(async () => {
      await checkoutPage.openApp(config.labBaseUrl);
      await checkoutPage.resetClientSession();
      await checkoutPage.openApp(config.labBaseUrl);
      await checkoutPage.enterPin(config.attendantPin);
    });
  },
});

export { expect };

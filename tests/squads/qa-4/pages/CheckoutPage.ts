import type { Locator, Page } from '@playwright/test';
import type { KdsStation, UnitCode } from '../masses/checkout.mass';

/**
 * Page Object Model puro (sem `expect`), encapsulando seletores e ações do Backoffice e KDS.
 */
export class CheckoutPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly navigation: Locator;
  readonly pinTabButton: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitLoginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.locator('main').first();
    this.navigation = page.locator('nav, aside').first();
    this.pinTabButton = page.getByRole('button', { name: /pin|cozinha/i }).first();
    this.emailInput = page.locator('input[type="email"], input[name*="email" i]').first();
    this.passwordInput = page.locator('input[type="password"], input[name*="password" i]').first();
    this.submitLoginButton = page.getByRole('button', { name: /entrar|acessar|login/i }).first();
  }

  async openApp(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.page.locator('body').waitFor({ state: 'visible' });
  }

  async loginWithEmail(email: string, password: string): Promise<void> {
    await this.openApp();
    if (!email || !password) return;
    if (await this.emailInput.isVisible().catch(() => false)) {
      await this.emailInput.fill(email);
      await this.passwordInput.fill(password);
      await this.submitLoginButton.click();
      await this.page.waitForLoadState('networkidle').catch(() => {});
    }
  }

  async loginWithPin(pin: string): Promise<void> {
    await this.openApp();
    if (!pin) return;
    if (await this.pinTabButton.isVisible().catch(() => false)) {
      await this.pinTabButton.click();
    }
    for (const digit of pin.split('')) {
      const digitBtn = this.page.getByRole('button', { name: new RegExp(`^${digit}$`) }).first();
      if (await digitBtn.isVisible().catch(() => false)) {
        await digitBtn.click();
      }
    }
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  async selectUnit(unitCode: UnitCode): Promise<void> {
    const unitTrigger = this.page.getByText(new RegExp(unitCode, 'i')).first();
    if (await unitTrigger.isVisible().catch(() => false)) {
      await unitTrigger.click();
    }
  }

  async navigateToModule(labelPattern: RegExp): Promise<void> {
    const target = this.page
      .getByRole('button', { name: labelPattern })
      .or(this.page.getByRole('link', { name: labelPattern }))
      .first();
    if (await target.isVisible().catch(() => false)) {
      await target.click();
      await this.page.waitForLoadState('networkidle').catch(() => {});
    }
  }

  async selectKdsStation(station: KdsStation): Promise<void> {
    const stationMap: Record<KdsStation, RegExp> = {
      quente: /quente/i,
      fria: /fria|garde/i,
      confeitaria: /confeitaria|copa|sobremesa/i,
    };
    const stationBtn = this.page.getByRole('button', { name: stationMap[station] }).first();
    if (await stationBtn.isVisible().catch(() => false)) {
      await stationBtn.click();
    }
  }

  async getBodyText(): Promise<string> {
    return this.page.locator('body').innerText();
  }

  async hasBackofficeSwitchButton(): Promise<boolean> {
    const backofficeBtn = this.page.getByRole('button', { name: /backoffice/i }).first();
    return backofficeBtn.isVisible().catch(() => false);
  }
}

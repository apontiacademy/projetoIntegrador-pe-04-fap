import { Locator, Page } from '@playwright/test';

/**
 * Page Object Model (POM) puro sem assercoes `expect` internas.
 * Encapsula interacoes dos fluxos de Login Dual-Shell, Backoffice, KDS, Termometria, Balanca e Despensa.
 */
export class CheckoutPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitLoginButton: Locator;
  readonly pinTabButton: Locator;
  readonly pinInput: Locator;
  readonly pinSubmitButton: Locator;
  readonly backofficeHoldButton: Locator;
  readonly auditLockBadge: Locator;
  readonly drawerContainer: Locator;
  readonly thermalStationNav: Locator;
  readonly wasteStationNav: Locator;
  readonly pantryStationNav: Locator;
  readonly inventoryNav: Locator;
  readonly menuPlanNav: Locator;
  readonly hotBoxNav: Locator;
  readonly equipmentInput: Locator;
  readonly temperatureInput: Locator;
  readonly saveTemperatureButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page
      .locator(
        'input[type="email"], input[name*="email" i], input[placeholder*="email" i], input[placeholder*="e-mail" i]',
      )
      .first();
    this.passwordInput = page
      .locator('input[type="password"], input[name*="password" i], input[placeholder*="senha" i]')
      .first();
    this.submitLoginButton = page
      .locator('button[type="submit"], button:has-text("Entrar"), button:has-text("Acessar")')
      .first();
    this.pinTabButton = page
      .locator(
        'button:has-text("Cozinha PIN"), button:has-text("PIN"), [role="tab"]:has-text("PIN")',
      )
      .first();
    this.pinInput = page
      .locator(
        'input[inputmode="numeric"], input[maxlength="4"], input[placeholder*="PIN" i], input[name*="pin" i]',
      )
      .first();
    this.pinSubmitButton = page
      .locator('button:has-text("Confirmar"), button:has-text("Entrar com PIN"), button[type="submit"]')
      .last();
    this.backofficeHoldButton = page.locator(
      'button:has-text("Segure p/ Backoffice"), button:has-text("Backoffice")',
    );
    this.auditLockBadge = page.locator(
      ':text-matches("Auditoria:\\s*Bloqueada|Auditoria\\s*Bloqueada", "i")',
    );
    this.drawerContainer = page.locator(
      '[role="dialog"], aside[data-state="open"], [class*="drawer" i][class*="open" i], [data-testid*="drawer" i]',
    );
    this.thermalStationNav = page
      .locator('button:has-text("Termometria"), a:has-text("Termometria"), [data-testid*="thermal" i]')
      .first();
    this.wasteStationNav = page
      .locator('button:has-text("Balança"), button:has-text("Balanca"), a:has-text("Balança")')
      .first();
    this.pantryStationNav = page
      .locator('button:has-text("Despensa"), a:has-text("Despensa"), [data-testid*="pantry" i]')
      .first();
    this.inventoryNav = page
      .locator('button:has-text("Estoque"), a:has-text("Estoque & PVPS")')
      .first();
    this.menuPlanNav = page
      .locator('button:has-text("Cardápio"), a:has-text("Cardápio & Compras")')
      .first();
    this.hotBoxNav = page
      .locator('button:has-text("Hot Box"), a:has-text("Expedição Hot Box")')
      .first();
    this.equipmentInput = page
      .locator(
        'select[name*="equipment" i], input[name*="equipment" i], input[placeholder*="equipamento" i], input[placeholder*="câmara" i]',
      )
      .first();
    this.temperatureInput = page
      .locator(
        'input[name*="temperature" i], input[type="number"], input[placeholder*="temperatura" i], input[placeholder*="°C" i]',
      )
      .first();
    this.saveTemperatureButton = page
      .locator('button:has-text("Registrar"), button:has-text("Salvar"), button[type="submit"]')
      .first();
  }

  async openApp(url = '/'): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async resetClientSession(): Promise<void> {
    await this.page.context().clearCookies();
    await this.page
      .evaluate(() => {
        try {
          window.localStorage.clear();
          window.sessionStorage.clear();
        } catch {
          // ignora caso origin ainda nao esteja carregado
        }
      })
      .catch(() => {});
  }

  async loginWithEmail(email: string, password: string): Promise<void> {
    if (!email || !password) {
      throw new Error('Credenciais de e-mail/senha nao configuradas nas variaveis de ambiente.');
    }
    if (await this.emailInput.isVisible()) {
      await this.emailInput.fill(email);
      await this.passwordInput.fill(password);
      await this.submitLoginButton.click();
    }
  }

  async openPinMode(): Promise<void> {
    if (await this.pinTabButton.isVisible()) {
      await this.pinTabButton.click();
    }
  }

  async enterPin(pin: string): Promise<void> {
    if (!pin) {
      throw new Error('PIN operacional nao configurado nas variaveis de ambiente.');
    }
    await this.openPinMode();
    if (await this.pinInput.isVisible()) {
      await this.pinInput.fill(pin);
      if (await this.pinSubmitButton.isVisible()) {
        await this.pinSubmitButton.click();
      } else {
        await this.pinInput.press('Enter');
      }
    } else {
      for (const digit of pin) {
        const digitBtn = this.page.getByRole('button', { name: digit, exact: true });
        if (await digitBtn.isVisible()) {
          await digitBtn.click();
        } else {
          await this.page.keyboard.press(digit);
        }
      }
    }
  }

  async openThermalStation(): Promise<void> {
    if (await this.thermalStationNav.isVisible()) {
      await this.thermalStationNav.click();
    }
  }

  async openWasteStation(): Promise<void> {
    if (await this.wasteStationNav.isVisible()) {
      await this.wasteStationNav.click();
    }
  }

  async openPantryStation(): Promise<void> {
    if (await this.pantryStationNav.isVisible()) {
      await this.pantryStationNav.click();
    }
  }

  async openInventorySection(): Promise<void> {
    if (await this.inventoryNav.isVisible()) {
      await this.inventoryNav.click();
    }
  }

  async submitTemperatureReading(equipment: string, temperature: number): Promise<void> {
    if (await this.equipmentInput.isVisible()) {
      const tag = await this.equipmentInput.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') {
        await this.equipmentInput.selectOption({ label: equipment }).catch(async () => {
          await this.equipmentInput.selectOption({ index: 1 }).catch(() => {});
        });
      } else {
        await this.equipmentInput.fill(equipment);
      }
    }
    if (await this.temperatureInput.isVisible()) {
      await this.temperatureInput.fill(String(temperature));
    }
    if (await this.saveTemperatureButton.isVisible()) {
      await this.saveTemperatureButton.click();
    }
  }

  async advanceTicketStatus(index = 0): Promise<void> {
    const advanceButtons = this.page.locator(
      'button:has-text("Iniciar"), button:has-text("Preparar"), button:has-text("Pronto"), button:has-text("Avançar"), button:has-text("Bump")',
    );
    const target = advanceButtons.nth(index);
    if (await target.isVisible()) {
      await target.click();
    }
  }

  async pressEscapeKey(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  async getBodyText(): Promise<string> {
    return (await this.page.locator('body').textContent()) ?? '';
  }
}

import { Locator, Page } from '@playwright/test';

export class KdsAndThermalPage {
  readonly page: Page;
  readonly thermalStationNav: Locator;
  readonly wasteStationNav: Locator;
  readonly pantryStationNav: Locator;
  readonly equipmentInput: Locator;
  readonly temperatureInput: Locator;
  readonly saveTemperatureButton: Locator;
  readonly bodyLocator: Locator;

  constructor(page: Page) {
    this.page = page;
    this.thermalStationNav = page
      .locator('button:has-text("Temperatura RDC"), button:has-text("Termometria"), a:has-text("Termometria"), [data-testid*="thermal" i]')
      .first();
    this.wasteStationNav = page
      .locator('button:has-text("Balança"), button:has-text("Balanca"), a:has-text("Balança")')
      .first();
    this.pantryStationNav = page
      .locator('button:has-text("Despensa"), a:has-text("Despensa"), [data-testid*="pantry" i]')
      .first();
    this.equipmentInput = page
      .locator('select, select[name*="equipment" i], input[name*="equipment" i], input[placeholder*="equipamento" i], input[placeholder*="câmara" i]')
      .first();
    this.temperatureInput = page
      .locator('input[name*="temperature" i], input[type="number"], input[placeholder*="temperatura" i], input[placeholder*="°C" i]')
      .first();
    this.saveTemperatureButton = page
      .locator('button:has-text("Gravar Registro"), button:has-text("Registrar"), button:has-text("Salvar"), button[type="submit"]')
      .first();
    this.bodyLocator = page.locator('body');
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

  async advanceTicketStatus(ticketLabelOrIndex = 0): Promise<void> {
    const advanceButtons = this.page.locator(
      'button:has-text("Iniciar"), button:has-text("Preparar"), button:has-text("Pronto"), button:has-text("Avançar"), button:has-text("Bump")',
    );
    const target = advanceButtons.nth(ticketLabelOrIndex);
    if (await target.isVisible()) {
      await target.click();
    }
  }
}

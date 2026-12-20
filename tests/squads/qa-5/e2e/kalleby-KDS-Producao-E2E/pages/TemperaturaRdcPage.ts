import { expect, Locator, Page } from 'playwright/test';

export class TemperaturaRdcPage {
  readonly page: Page;
  readonly inputTemperatura: Locator;
  readonly seletorTurno: Locator;
  readonly botaoGravarRegistro: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inputTemperatura = page.getByLabel(/temperatura em graus celsius/i);
    this.seletorTurno = page.getByLabel(/turno da aferição térmica/i);
    this.botaoGravarRegistro = page.getByRole('button', {
      name: /gravar registro sanitário/i,
    });
  }

  async selecionarEquipamento(nomeEquipamento: string) {
    await this.page
      .getByRole('button', { name: new RegExp(nomeEquipamento, 'i') })
      .click();
  }

  async informarTemperatura(valorCelsius: string) {
    await this.inputTemperatura.fill(valorCelsius);
  }

  async validarStatusConforme() {
    await expect(this.page.getByText(/conforme rdc 216/i).first()).toBeVisible();
  }

  async gravarAfericaoEValidarHistorico() {
    await this.botaoGravarRegistro.click();
    await expect(this.page.getByText(/aferição salva:/i)).toBeVisible();
    await expect(this.page.getByText(/histórico de planilha térmica/i)).toBeVisible();
  }
}
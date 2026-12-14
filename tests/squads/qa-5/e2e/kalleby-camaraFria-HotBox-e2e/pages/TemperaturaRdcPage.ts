import { expect, Locator, Page } from 'playwright/test';

export class TemperaturaRdcPage {
  readonly page: Page;
  readonly botaoAbaTemperaturaRdc: Locator;
  readonly inputTemperatura: Locator;
  readonly seletorTurno: Locator;
  readonly botaoGravarRegistro: Locator;

  constructor(page: Page) {
    this.page = page;
    this.botaoAbaTemperaturaRdc = page.getByRole('button', { name: /temperatura rdc/i });
    this.inputTemperatura = page.getByLabel(/temperatura em graus celsius/i);
    this.seletorTurno = page.getByLabel(/turno da aferição térmica/i);
    this.botaoGravarRegistro = page.getByRole('button', {
      name: /gravar registro sanitário/i,
    });
  }

  async abrirEstacaoTemperaturaRdc() {
    await this.botaoAbaTemperaturaRdc.click();
    await expect(
      this.page.getByText(/selecione o equipamento \/ ponto crítico/i)
    ).toBeVisible();
  }

  async selecionarEquipamento(nomeEquipamento: string) {
    await this.page
      .locator('button')
      .filter({ hasText: nomeEquipamento })
      .first()
      .click();
  }

  async informarTemperatura(valorCelsius: string) {
    await this.inputTemperatura.fill(valorCelsius);
  }

  async validarConformeAoVivo() {
    await expect(this.page.getByText(/conforme rdc 216/i).first()).toBeVisible();
  }

  async validarDesvioCriticoAoVivo(trechoDetalhe?: RegExp) {
    await expect(this.page.getByText(/desvio crítico — fora da faixa/i)).toBeVisible();
    if (trechoDetalhe) {
      await expect(this.page.getByText(trechoDetalhe)).toBeVisible();
    }
  }

  async gravarAfericao(statusEsperadoNoAviso: 'CONFORME RDC 216' | 'DESVIO CRÍTICO') {
    await this.botaoGravarRegistro.click();
    await expect(
      this.page.getByText(new RegExp(`aferição salva:.*${statusEsperadoNoAviso}`, 'i'))
    ).toBeVisible();
    await expect(this.page.getByText(/histórico de planilha térmica/i)).toBeVisible();
  }

  async validarRegistroNoHistorico(
    nomeEquipamento: string,
    temperaturaFormatadaPtBr: string,
    statusHistorico: 'CONFORME RDC 216' | 'DESVIO'
  ) {
    const itemHistorico = this.page
      .locator('div')
      .filter({ hasText: nomeEquipamento })
      .filter({ hasText: `${temperaturaFormatadaPtBr} °C` })
      .filter({ hasText: statusHistorico })
      .first();

    await expect(itemHistorico).toBeVisible();
  }
}
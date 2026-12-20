import { expect, Locator, Page } from 'playwright/test';

export type EstacaoKds =
  | 'Fila KDS'
  | 'Balança Desperdício'
  | 'Temperatura RDC'
  | 'Despensa Rápida';

export class KdsShellPage {
  readonly page: Page;
  readonly navEstacoes: Locator;
  readonly seletorUnidade: Locator;
  readonly botaoTrocarPin: Locator;
  readonly areaPrincipal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navEstacoes = page.getByRole('navigation', { name: /estações do kds/i });
    this.seletorUnidade = page.getByLabel(/selecionar unidade no kds/i);
    this.botaoTrocarPin = page.getByRole('button', { name: /trocar pin/i });
    this.areaPrincipal = page.locator('main');
  }

  async abrir(urlBase: string) {
    await this.page.goto(urlBase, { waitUntil: 'domcontentloaded' });
  }

  async autenticarSeNecessario(email: string, senha: string) {
    const campoEmail = this.page.getByPlaceholder('nome@empresa.com.br');

    if (await campoEmail.isVisible({ timeout: 3000 }).catch(() => false)) {
      await campoEmail.fill(email);
      await this.page.getByPlaceholder('••••••••').fill(senha);
      await this.page.getByRole('button', { name: 'Entrar no Sistema' }).click();
      await expect(campoEmail).toBeHidden({ timeout: 10_000 });
    }
  }

  async abrirEstacao(estacao: EstacaoKds) {
    await expect(this.navEstacoes).toBeVisible({ timeout: 10_000 });
    await this.navEstacoes
      .getByRole('button', { name: new RegExp(estacao, 'i') })
      .click();
  }

  async selecionarPrimeiraUnidadeSeDisponivel() {
    if (await this.seletorUnidade.isVisible().catch(() => false)) {
      const opcoes = await this.seletorUnidade.locator('option').all();
      if (opcoes.length > 0) {
        const valor = await opcoes[0].getAttribute('value');
        if (valor) {
          await this.seletorUnidade.selectOption(valor);
        }
      }
    }
  }

  async trocarOperadorPorPin(pin: string) {
    await expect(this.botaoTrocarPin).toBeVisible();
    await this.botaoTrocarPin.click();

    for (const digito of pin.split('')) {
      await this.page.getByRole('button', { name: digito, exact: true }).first().click();
    }
  }

  async validarZeroValoresFinanceiros() {
    await expect(this.areaPrincipal).not.toContainText(/R\$\s*\d/);
  }
}
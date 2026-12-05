import { expect, Locator, Page } from 'playwright/test';

export type CategoriaPerda = 'Pré-Preparo' | 'Sobra Limpa' | 'Resto Ingesto';

export class BalancaDesperdicioPage {
  readonly page: Page;
  readonly seletorReceita: Locator;
  readonly botaoModoCubas: Locator;
  readonly botaoModoPesoDireto: Locator;
  readonly botaoRegistrarPesagem: Locator;
  readonly botaoZerar: Locator;

  constructor(page: Page) {
    this.page = page;
    this.seletorReceita = page.locator('#kds-waste-recipe');
    this.botaoModoCubas = page.getByRole('button', { name: /modo cubas \(gn\)/i });
    this.botaoModoPesoDireto = page.getByRole('button', { name: /peso direto \(kg\)/i });
    this.botaoRegistrarPesagem = page.getByRole('button', { name: /registrar pesagem/i });
    this.botaoZerar = page.getByRole('button', { name: /zerar balança/i });
  }

  async selecionarCategoria(categoria: CategoriaPerda) {
    await this.page.getByRole('button', { name: new RegExp(categoria, 'i') }).click();
  }

  async selecionarGrupoAlimentar(grupo: string) {
    await this.page.getByRole('button', { name: new RegExp(grupo, 'i') }).click();
  }

  async ativarModoCubas() {
    await this.botaoModoCubas.click();
  }

  async selecionarQuantidadeCubas(quantidade: 1 | 2 | 3 | 4 | 5) {
    await this.page
      .getByRole('button', { name: String(quantidade), exact: true })
      .first()
      .click();
  }

  async registrarPesagemEValidarSucesso() {
    await this.botaoRegistrarPesagem.click();
    await expect(
      this.page.getByText(/refeições perdidas.*registrado!/i)
    ).toBeVisible();
  }
}
import { expect, Locator, Page } from 'playwright/test';

export class DespensaRapidaPage {
  readonly page: Page;
  readonly campoBusca: Locator;
  readonly filtroCardapio: Locator;
  readonly filtroTodos: Locator;

  constructor(page: Page) {
    this.page = page;
    this.campoBusca = page.getByPlaceholder(/buscar insumo, lote pvps ou câmara/i);
    this.filtroCardapio = page.getByRole('button', { name: /do cardápio/i });
    this.filtroTodos = page.getByRole('button', { name: /todos insumos/i });
  }

  async buscarInsumo(termo: string) {
    await this.campoBusca.fill(termo);
  }

  async exibirTodosInsumos() {
    await this.filtroTodos.click();
  }

  async realizarBaixaRapidaUnidade(quantidade: 1 | 5 | 10 = 1) {
    const botaoBaixa = this.page
      .getByRole('button', { name: new RegExp(`^-${quantidade}\\s`, 'i') })
      .first();

    if (await botaoBaixa.isEnabled().catch(() => false)) {
      await botaoBaixa.click();
      await expect(
        this.page.getByText(/baixa registrada no kardex:/i)
      ).toBeVisible();
      return true;
    }
    return false;
  }
}
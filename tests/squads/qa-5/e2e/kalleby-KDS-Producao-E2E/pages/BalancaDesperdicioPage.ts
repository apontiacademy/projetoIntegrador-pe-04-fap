import { expect, Locator, Page } from 'playwright/test';

export type CategoriaPerda = 'Pré-Preparo' | 'Sobra Limpa' | 'Resto Ingesto';
export type PesoRapido = '+0,5 kg' | '+1 kg' | '+2 kg' | '+5 kg';
export type DigitoBalanca = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | ',';

export class BalancaDesperdicioPage {
  readonly page: Page;
  readonly seletorReceita: Locator;
  readonly botaoRegistrarPesagem: Locator;
  readonly botaoZerar: Locator;

  constructor(page: Page) {
    this.page = page;
    this.seletorReceita = page.getByLabel(/2\. preparação \/ item pesado na balança/i);
    this.botaoRegistrarPesagem = page.getByRole('button', { name: /registrar pesagem/i });
    this.botaoZerar = page.getByRole('button', { name: /zerar balança/i });
  }

  async selecionarCategoria(categoria: CategoriaPerda) {
    await this.page.getByRole('button', { name: new RegExp(categoria, 'i') }).click();
  }

  async selecionarMotivo(motivo: string) {
    await this.page.getByRole('button', { name: new RegExp(motivo, 'i') }).click();
  }

  async adicionarPesoRapido(peso: PesoRapido) {
    await this.page.getByRole('button', { name: peso, exact: true }).click();
  }

  async digitarNumeroTeclado(digito: DigitoBalanca) {
    await this.page.getByRole('button', { name: digito, exact: true }).click();
  }

  async registrarPesagemEValidarSucesso() {
    await this.botaoRegistrarPesagem.click();
    await expect(
      this.page.getByText(/refeições perdidas.*registrado!/i)
    ).toBeVisible();
  }
}
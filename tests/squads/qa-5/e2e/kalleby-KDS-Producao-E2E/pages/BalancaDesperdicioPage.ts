import { expect, Locator, Page } from 'playwright/test';

export type CategoriaPerda = 'Pré-Preparo' | 'Sobra Limpa' | 'Resto Ingesto';
export type PesoRapido = '+0,5 kg' | '+1 kg' | '+2 kg' | '+5 kg';
export type DigitoBalanca = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | ',';
export type QuantidadeCubas = '1' | '2' | '3' | '4' | '5';
export type PesoPorCuba = '2 kg' | '2,5 kg' | '3 kg' | '4 kg' | '5 kg';

export class BalancaDesperdicioPage {
  readonly page: Page;
  readonly seletorReceita: Locator;
  readonly botaoRegistrarPesagem: Locator;
  readonly botaoZerar: Locator;
  readonly botaoModoPesoDireto: Locator;

  constructor(page: Page) {
    this.page = page;
    this.seletorReceita = page.getByLabel(/2\. preparação \/ item pesado na balança/i);
    this.botaoRegistrarPesagem = page.getByRole('button', { name: /registrar pesagem/i });
    this.botaoZerar = page.getByRole('button', { name: /zerar balança/i });
    this.botaoModoPesoDireto = page.getByRole('button', { name: /peso direto \(kg\)/i });
  }

  // A tela abre em "Modo Cubas (GN)". Os atalhos "+N kg" e o teclado numérico
  // só existem em "Peso Direto (kg)", então o modo precisa ser trocado antes.
  async selecionarModoPesoDireto() {
    await this.botaoModoPesoDireto.click();
    // Aguarda o modo realmente trocar antes de interagir com os controles dele.
    await expect(
      this.page.getByRole('button', { name: '+1 kg', exact: true })
    ).toBeVisible();
  }

  async selecionarModoCubas() {
    await this.page.getByRole('button', { name: 'Modo Cubas (GN)', exact: true }).click();
    await expect(this.page.getByText('Peso Total Calculado por Cubas')).toBeVisible();
  }

  async selecionarGrupoAlimentar(grupo: string) {
    await this.page.getByRole('button', { name: grupo, exact: true }).click();
  }

  async selecionarQuantidadeCubas(quantidade: QuantidadeCubas) {
    await this.page
      .getByText('Quantidade de Cubas (GN)', { exact: true })
      .locator('..')
      .getByRole('button', { name: quantidade, exact: true })
      .click();
  }

  async selecionarPesoPorCuba(peso: PesoPorCuba) {
    await this.page
      .getByText('Peso Médio por Cuba (kg)', { exact: true })
      .locator('..')
      .getByRole('button', { name: peso, exact: true })
      .click();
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
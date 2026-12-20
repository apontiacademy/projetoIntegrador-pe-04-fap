import { expect, Locator, Page } from 'playwright/test';

export type PracaKds =
  | 'Todas Praças'
  | 'Cozinha Quente'
  | 'Garde-Manger / Fria'
  | 'Copa & Sobremesas';

export class FilaKdsPage {
  readonly page: Page;
  readonly popDialog: Locator;

  constructor(page: Page) {
    this.page = page;
    this.popDialog = page.getByRole('dialog');
  }

  async filtrarPorPraca(praca: PracaKds) {
    await this.page.getByRole('button', { name: new RegExp(praca, 'i') }).click();
  }

  async selecionarTurno(turno: string) {
    await this.page.getByRole('button', { name: new RegExp(`^${turno}$`, 'i') }).click();
  }

  async iniciarPrimeiroPreparo() {
    const botaoIniciar = this.page
      .getByRole('button', { name: /iniciar preparo/i })
      .first();

    if (await botaoIniciar.isVisible().catch(() => false)) {
      await botaoIniciar.click();
      await expect(
        this.page.getByText(/em produção|atenção sla excedido/i).first()
      ).toBeVisible();
      return true;
    }
    return false;
  }

  async finalizarPrimeiroTicket() {
    const botaoFinalizar = this.page
      .getByRole('button', { name: /finalizar \/ bump/i })
      .first();

    await expect(botaoFinalizar).toBeVisible();
    await botaoFinalizar.click();
    await expect(this.page.getByText(/expedido \/ pronto/i).first()).toBeVisible();
  }

  async abrirPrimeiroPop() {
    const botaoPop = this.page.getByRole('button', { name: /ver pop/i }).first();

    if (await botaoPop.isVisible().catch(() => false)) {
      await botaoPop.click();
      await expect(this.popDialog).toBeVisible();
      return true;
    }
    return false;
  }

  async validarConteudoPopSemR$() {
    await expect(this.popDialog).toContainText(/pop operacional/i);
    await expect(this.popDialog).toContainText(/modo de preparo padrão/i);
    await expect(this.popDialog).not.toContainText(/R\$\s*\d/);
  }

  async fecharPop() {
    await this.popDialog.getByRole('button', { name: /fechar pop/i }).click();
    await expect(this.popDialog).toBeHidden();
  }
}
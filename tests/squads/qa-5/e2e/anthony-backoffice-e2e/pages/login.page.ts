import { expect, type Locator, type Page } from 'playwright/test';

/** Tela de login do Backoffice, na aba "Escritório" (e-mail e senha). */
export class LoginPage {
  readonly page: Page;
  readonly abaEscritorio: Locator;
  readonly campoEmail: Locator;
  readonly campoSenha: Locator;
  readonly botaoEntrar: Locator;

  constructor(page: Page) {
    this.page = page;
    this.abaEscritorio = page.getByRole('button', { name: 'Escritório', exact: true });
    // Os rótulos "E-mail Corporativo" e "Senha de Acesso" não estão ligados aos campos
    // (sem for/id), então getByLabel não os encontra. Por isso usamos o placeholder e o tipo.
    this.campoEmail = page.getByPlaceholder('nome@empresa.com.br');
    this.campoSenha = page.locator('input[type="password"]');
    this.botaoEntrar = page.getByRole('button', { name: 'Entrar no Sistema', exact: true });
  }

  async abrir(): Promise<void> {
    await this.page.goto('/');
    await expect(this.abaEscritorio).toBeVisible();
  }

  async entrar(email: string, senha: string): Promise<void> {
    await this.abaEscritorio.click();
    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();
  }
}

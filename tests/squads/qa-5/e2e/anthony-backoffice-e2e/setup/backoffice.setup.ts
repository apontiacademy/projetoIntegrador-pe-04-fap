import { expect, test as setup } from 'playwright/test';
import { LoginPage } from '../pages/login.page';
import { SESSAO_BACKOFFICE } from '../support/caminhos';

setup('autentica no Backoffice e salva a sessão', async ({ page }) => {
  const email = process.env.E2E_BACKOFFICE_EMAIL;
  const senha = process.env.E2E_BACKOFFICE_PASSWORD;
  if (!email || !senha) {
    throw new Error(
      'Defina E2E_BACKOFFICE_EMAIL e E2E_BACKOFFICE_PASSWORD no arquivo tests/squads/qa-5/.env.local (modelo: .env.example).'
    );
  }

  const login = new LoginPage(page);
  await login.abrir();
  await login.entrar(email, senha);

  // Login concluído: o formulário some e o menu lateral do Backoffice aparece.
  // No viewport de desktop, a barra de navegação mobile fica oculta, então só o menu lateral é encontrado.
  await expect(login.botaoEntrar).toBeHidden();
  await expect(page.getByRole('navigation')).toBeVisible();

  await page.context().storageState({ path: SESSAO_BACKOFFICE });
});

import { expect, test as setup } from 'playwright/test';
import { LoginPage } from '../pages/login.page';
import { SESSAO_NUTRICIONISTA } from '../support/caminhos';

setup('autentica como nutricionista e salva a sessão', async ({ page }) => {
  const email = process.env.E2E_NUTRICIONISTA_EMAIL;
  const senha = process.env.E2E_NUTRICIONISTA_PASSWORD;
  if (!email || !senha) {
    throw new Error(
      'Defina E2E_NUTRICIONISTA_EMAIL e E2E_NUTRICIONISTA_PASSWORD no arquivo tests/squads/qa-5/.env.local (modelo: .env.example).'
    );
  }

  const login = new LoginPage(page);
  await login.abrir();
  await login.entrar(email, senha);

  await expect(login.botaoEntrar).toBeHidden();
  // Confere que entrou com o perfil certo: o estoquista não tem "Fichas Técnicas" no menu.
  // Sem isso, credenciais de outro perfil no .env.local só apareceriam como falhas confusas nos testes.
  await expect(
    page.getByRole('navigation').getByRole('button', { name: 'Fichas Técnicas', exact: true })
  ).toBeVisible();

  await page.context().storageState({ path: SESSAO_NUTRICIONISTA });
});

import { expect, test } from 'playwright/test';

test.describe('Smoke - Backoffice', () => {
  test(
    'usuário autenticado abre o Backoffice com o menu de navegação',
    { tag: '@smoke' },
    async ({ page }) => {
      // Dado: a sessão salva pelo setup de login (storageState)
      // Quando: abro o sistema
      await page.goto('/');

      // Então: entro direto no Backoffice, sem passar pela tela de login
      await expect(page.getByRole('button', { name: 'Entrar no Sistema', exact: true })).toBeHidden();
      await expect(page.getByRole('navigation')).toBeVisible();
    }
  );
});

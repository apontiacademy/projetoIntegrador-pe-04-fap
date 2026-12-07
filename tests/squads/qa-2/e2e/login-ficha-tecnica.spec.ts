import { test, expect } from 'playwright/test';
import { ADMIN_LAB_EMAIL, ADMIN_LAB_PASSWORD, loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 Andre - Login Admin Lab e Ficha Tecnica', () => {
  test('deve autenticar no ambiente Lab e acessar o modulo de Ficha Tecnica', async ({ page }) => {
    test.skip(!ADMIN_LAB_PASSWORD, 'Defina LAB_ADMIN_PASSWORD para autenticar no ambiente Lab');

    await loginAsAdminLab(page, ADMIN_LAB_EMAIL, ADMIN_LAB_PASSWORD);

    const fichaNav = page.getByRole('button', { name: /ficha.*t[eé]cnica|receita/i }).or(
      page.getByRole('link', { name: /ficha.*t[eé]cnica|receita/i })
    );
    await fichaNav.first().click();

    await expect(page.getByText(/ficha.*t[eé]cnica|receita|por[cç][aã]o|rendimento/i).first()).toBeVisible();
  });
});
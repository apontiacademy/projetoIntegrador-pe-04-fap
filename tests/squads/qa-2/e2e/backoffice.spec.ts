import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 Andre - Login Admin Lab e Ficha Tecnica', () => {
  test('deve autenticar no ambiente Lab e acessar o modulo de Ficha Tecnica', async ({ page }) => {
    await loginAsAdminLab(page);

    await page.getByRole('button', { name: /fichas técnicas/i }).first().click();

    await expect(page.getByText('Fichas Técnicas & POP')).toBeVisible();
    await expect(page.getByRole('button', { name: /nova ficha técnica/i })).toBeVisible();
  });
});
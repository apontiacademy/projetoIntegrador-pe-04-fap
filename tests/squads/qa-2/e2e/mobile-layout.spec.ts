import { test, expect, Page } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.use({ viewport: { width: 390, height: 844 } });

async function semOverflowHorizontal(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

test.describe('QA-2 Caio - Layout mobile 390x844', () => {
  test('tela de login não tem rolagem horizontal', async ({ page }) => {
    await page.goto('/');
    await semOverflowHorizontal(page);
  });

  test('telas principais do backoffice não têm rolagem horizontal', async ({ page }) => {
    await loginAsAdminLab(page);
    await expect(page.getByText(/margem bruta/i).first()).toBeVisible();
    await semOverflowHorizontal(page);

    for (const aba of ['Planejador', 'Receitas', 'Estoque', 'Sobras', 'Painel']) {
      await page.getByRole('button', { name: new RegExp(`^${aba}`) }).last().click();
      await semOverflowHorizontal(page);
    }
  });
});

import { test, expect, Page } from 'playwright/test';

async function loginByPin(page: Page, pin: string) {
  await page.goto('/');

  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  await expect(page.getByText(/digite seu pin de 4 dígitos/i)).toBeVisible();

  for (const digit of pin) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
}

async function assertNoBackofficeAndNoReais(page: Page) {
  // Garante que não existe botão de Backoffice visível
  await expect(page.getByRole('button', { name: /backoffice/i })).toHaveCount(0);

  // Garante zero valores monetários em "R$" na tela
  const bodyText = (await page.locator('body').innerText()).trim();
  expect(bodyText).not.toMatch(/R\$\s*\d/i);
  expect(bodyText).not.toContain('R$');
}

test.describe('RBAC por PIN - Cozinheiro e Atendente', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.clear();
    });
  });

  test('QA2 - Cozinheiro (PIN 8100) não vê botão de Backoffice nem valores em R$', async ({ page }) => {
    await loginByPin(page, '8100');
    await assertNoBackofficeAndNoReais(page);
  });

  test('QA2 - Atendente (PIN 8200) não vê botão de Backoffice nem valores em R$', async ({ page }) => {
    await loginByPin(page, '8200');
    await assertNoBackofficeAndNoReais(page);
  });
});
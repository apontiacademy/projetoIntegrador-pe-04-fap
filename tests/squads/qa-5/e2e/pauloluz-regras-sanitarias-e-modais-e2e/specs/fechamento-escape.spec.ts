import { expect, test } from 'playwright/test';

// Confirma que o modal de beneficiamento fecha ao pressionar Esc.
test('fecha o modal de beneficiamento ao pressionar Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Helena Tavares admin/ }).click();

  await page.getByRole('button', { name: /Estoque & PVPS/ }).click();
  await page.getByRole('button', { name: /Açougue \/ Proteínas/ }).click();
  await page.getByRole('button', { name: 'Registrar Beneficiamento' }).click();

  const modal = page.getByRole('dialog', { name: 'Registrar Beneficiamento no Açougue' });
  await expect(modal).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});

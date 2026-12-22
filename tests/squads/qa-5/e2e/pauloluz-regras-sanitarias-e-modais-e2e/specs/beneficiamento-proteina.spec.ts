import { expect, test } from 'playwright/test';

// 4 kg de perda em 20 kg representam 20%, acima da meta definida de 15%.
test('classifica a quebra de proteína acima do limite', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Helena Tavares admin/ }).click();

  await page.getByRole('button', { name: /Estoque & PVPS/ }).click();
  await page.getByRole('button', { name: /Açougue \/ Proteínas/ }).click();
  await page.getByRole('button', { name: 'Registrar Beneficiamento' }).click();

  await page.getByLabel('Categoria de Proteína').selectOption('aves');
  await page.getByLabel('Nome do Corte / Processo').fill('Teste QA Sprint 3');
  await page.getByLabel('Peso Bruto (kg)').fill('20');
  await page.getByLabel('Apara / Sebo (kg)').fill('4');
  await page.getByLabel('Rejeito / Osso (kg)').fill('0');
  await page.getByLabel('Meta Máx Perda (%)').fill('15');

  const modal = page.getByRole('dialog', { name: 'Registrar Beneficiamento no Açougue' });
  await expect(modal).toContainText('20.0%');
  await expect(modal).toContainText('Acima do Limite');
});

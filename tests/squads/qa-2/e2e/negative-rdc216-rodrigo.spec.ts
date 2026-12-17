import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('Negative RDC-216 - Rodrigo-Beneficiamento de Proteínas (Acougue)', () => {
  test.beforeEach(async ({ page }) => {
await loginAsAdminLab(page);
  
// abre o menu de estoque
await page.getByRole('button', { name: /Estoque & PVPS/i }).first().click();

// entra na aba de acougue / proteinas
await page.getByRole('button', { name: /Açougue \/ Proteínas/i }).click();
await expect(page.getByRole('button', { name: /Registrar Beneficiamento/i })).toBeVisible();
  });

  test('quebra acima do limite deve ficar acima_do_limite no beneficiamento', async ({ page }) => {
    const corte= `QA2-Bovino Quebra Limite ${Date.now()}`;

    // abre o modal de beneficiamento
    await page.click('button:has-text("Registrar Beneficiamento")');

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    // preenche perda acima da meta (4kg em 10kg = 40%, meta 15%)
    await modal.getByLabel(/Nome do Corte \/ Processo/i).fill(corte);
     await modal.getByLabel(/Peso Bruto \(kg\)/i).fill('10');
      await modal.getByLabel(/Apara \/ Sebo \(kg\)/i).fill('3');
       await modal.getByLabel(/Rejeito \/ Osso \(kg\)/i).fill('1');
        await modal.getByLabel(/Meta Máx Perda \(%\)/i).fill('15');

        // Valida alerta de acima do limite no modal
        await modal.getByRole('button', { name: /Salvar Beneficiamento/i }).click();
        await expect(modal).toBeHidden();

        const linha = page.locator('tr', { hasText: corte });
        await expect(linha).toBeVisible();
        await expect(linha.getByText(/Acima do Limite/i)).toBeVisible();
  });
});
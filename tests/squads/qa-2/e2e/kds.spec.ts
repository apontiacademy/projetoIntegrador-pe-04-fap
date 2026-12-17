import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 Marcos - E2E KDS (Fila, POP Drawer sem R$ e Temperatura RDC 216)', () => {
  test('exibe fila de produção KDS, valida POP Drawer sem R$ e grava registro térmico conforme', async ({
    page,
  }) => {
    await loginAsAdminLab(page, 'chef@gastrolab.com.br', 'LabChef#2026');

    // 1. Fila de produção KDS visível (aba Fila KDS + cards/status de preparo)
    const filaTab = page.getByRole('button', { name: /fila kds/i }).first();
    await expect(filaTab).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/em produção|iniciar preparo/i).first()).toBeVisible({ timeout: 15000 });

    // 2. Abre o POP Drawer e garante ausência de valores financeiros em R$
    const popBtn = page.getByRole('button', { name: /ver pop/i }).first();
    await expect(popBtn).toBeVisible({ timeout: 10000 });
    await popBtn.click();

    const popTitle = page.getByText(/pop operacional/i).first();
    await expect(popTitle).toBeVisible({ timeout: 10000 });

    const drawerText = await page.locator('body').innerText();
    expect(drawerText).toMatch(/pop operacional/i);
    expect(drawerText).not.toMatch(/R\$\s*\d/);

    const closePopBtn = page.getByRole('button', { name: /fechar pop/i }).first();
    await expect(closePopBtn).toBeVisible({ timeout: 10000 });
    await closePopBtn.click();

    // 3. Muda para a estação Temperatura RDC e grava registro conforme (RDC 216)
    const tempTab = page.getByRole('button', { name: /temperatura rdc/i }).first();
    await expect(tempTab).toBeVisible({ timeout: 10000 });
    await tempTab.click();

    const tempInput = page.getByLabel(/temperatura em graus celsius/i);
    await expect(tempInput).toBeVisible({ timeout: 10000 });
    await tempInput.fill('68');

    await expect(page.getByText(/conforme rdc 216/i).first()).toBeVisible({ timeout: 10000 });

    const saveBtn = page.getByRole('button', { name: /gravar registro sanitário/i });
    await expect(saveBtn).toBeVisible({ timeout: 10000 });
    await expect(saveBtn).toBeEnabled({ timeout: 10000 });
    await saveBtn.click();

    await expect(page.getByText(/histórico de planilha térmica/i)).toBeVisible({ timeout: 10000 });
  });
});

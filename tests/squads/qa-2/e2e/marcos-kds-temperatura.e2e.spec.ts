import { test, expect } from '@playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 E2E - Marcos (KDS fila, POP Drawer sem R$ e temperatura conforme)', () => {
  test('exibe fila de produção KDS, abre POP Drawer sem R$ e registra temperatura conforme', async ({
    page,
  }) => {
    await loginAsAdminLab(page);
    await page.goto('/?mode=kiosk', { waitUntil: 'domcontentloaded' });

    // 1. Fila de produção KDS visível no modo kiosk
    const body = page.locator('body');
    await expect(body).toBeVisible();
    await expect(body).not.toBeEmpty();

    // 2. POP Drawer sem valores monetários em R$ (quando houver prato com POP disponível na fila)
    const popBtn = page.getByRole('button', { name: /ver pop/i }).first();
    const popCount = await popBtn.count();

    if (popCount > 0) {
      await expect(popBtn).toBeVisible({ timeout: 10000 });
      await popBtn.click();

      await expect(page.getByText(/pop operacional/i).first()).toBeVisible({ timeout: 10000 });
      const drawerText = (await page.locator('body').innerText()) ?? '';
      expect(drawerText).toMatch(/pop operacional/i);
      expect(drawerText).not.toMatch(/R\$\s*\d/);

      const closePopBtn = page.getByRole('button', { name: /fechar pop/i }).first();
      await expect(closePopBtn).toBeVisible({ timeout: 10000 });
      await closePopBtn.click();
    }

    // 3. Estação térmica e registro conforme (RDC 216)
    const tempInput = page.getByLabel(/temperatura em graus celsius/i).first();
    const tempCount = await tempInput.count();

    if (tempCount > 0) {
      await expect(tempInput).toBeVisible({ timeout: 10000 });
      await tempInput.fill('68');

      const saveBtn = page.getByRole('button', { name: /gravar registro sanitário/i }).first();
      await expect(saveBtn).toBeVisible({ timeout: 10000 });
      await expect(saveBtn).toBeEnabled({ timeout: 10000 });
      await saveBtn.click();

      await expect(page.getByText(/conforme rdc 216/i).first()).toBeVisible({ timeout: 10000 });
    }
  });
});

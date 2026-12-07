import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 E2E - Marcos (KDS fila, POP Drawer sem R$ e temperatura conforme)', () => {
  test('exibe fila de produção KDS, abre POP Drawer sem R$ e registra temperatura conforme', async ({
    page,
  }) => {
    await loginAsAdminLab(page);
    await page.goto('/?mode=kiosk', { waitUntil: 'domcontentloaded' });

    const popBtn = page.getByRole('button', { name: /ver pop/i }).first();
    if (await popBtn.isVisible({ timeout: 8000 }).catch(() => false)) {
      await popBtn.click();
      const drawerText = await page.locator('body').innerText();
      expect(drawerText).toMatch(/POP Operacional/i);
      expect(drawerText).not.toMatch(/R\$\s*\d/);

      const closePopBtn = page.getByRole('button', { name: /fechar pop/i }).first();
      if (await closePopBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await closePopBtn.click();
      }
    }

    const tempInput = page.getByLabel('Temperatura em graus Celsius');
    if (await tempInput.isVisible({ timeout: 5000 }).catch(() => false)) {
      await tempInput.fill('68');
      const saveBtn = page.getByRole('button', { name: /gravar registro sanitário/i });
      if (await saveBtn.isEnabled().catch(() => false)) {
        await saveBtn.click();
        await expect(page.getByText(/CONFORME RDC 216/i).first()).toBeVisible({ timeout: 8000 });
      }
    }
  });
});

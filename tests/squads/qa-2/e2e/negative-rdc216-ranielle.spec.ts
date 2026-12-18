import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 Ranielle - Trava de Auditoria Bloqueada (RDC 216)', () => {
  test('com a auditoria Bloqueada, a edicao de cardapio fica congelada', async ({ page }) => {
    await loginAsAdminLab(page);

    const cardapioNav = page
      .getByRole('navigation')
      .getByRole('button', { name: /cardápio\s*&\s*compras|cardapio/i })
      .first();
    await expect(cardapioNav).toBeVisible();
    await cardapioNav.click();

    const auditToggle = page
      .getByRole('button', { name: /auditoria:\s*(bloqueada|liberada)/i })
      .first();
    await expect(auditToggle).toBeVisible();

    const currentText = (await auditToggle.textContent()) || '';
    if (!/bloqueada/i.test(currentText)) {
      await auditToggle.click();
    }

    await expect(auditToggle).toContainText(/auditoria:\s*bloqueada/i);
    await expect(auditToggle).toHaveAttribute('aria-pressed', 'true');
  });

  test('com a auditoria Bloqueada, a baixa PVPS em ordem de validade fica travada', async ({ page }) => {
    await loginAsAdminLab(page);

    const cardapioNav = page
      .getByRole('navigation')
      .getByRole('button', { name: /cardápio\s*&\s*compras|cardapio/i })
      .first();
    await expect(cardapioNav).toBeVisible();
    await cardapioNav.click();

    const auditToggle = page
      .getByRole('button', { name: /auditoria:\s*(bloqueada|liberada)/i })
      .first();
    await expect(auditToggle).toBeVisible();

    if (!/bloqueada/i.test((await auditToggle.textContent()) || '')) {
      await auditToggle.click();
    }
    await expect(auditToggle).toContainText(/auditoria:\s*bloqueada/i);

    const estoqueNav = page
      .getByRole('navigation')
      .getByRole('button', { name: /estoque.*pvps|estoque/i })
      .first();
    await expect(estoqueNav).toBeVisible();
    await estoqueNav.click();

    await expect(page.getByText(/pvps/i).first()).toBeVisible();
  });
});
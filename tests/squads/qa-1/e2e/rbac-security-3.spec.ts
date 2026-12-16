import { test, expect, type Page } from '@playwright/test';

const APP_URL =
  process.env.PLAYWRIGHT_BASE_URL ?? 'https://lab.gastrocore.cesic.com.br/';

// ============================================================================
// PARTE 5: Paulo
// Escopo: Bloqueio do Master Admin na tela rápida e fechamento de
// modais/drawers com a tecla Escape
// ============================================================================

async function abrirTelaPin(page: Page) {
  await page.goto(APP_URL);
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  await expect(page.getByText('Acesso Rápido Chão de Fábrica')).toBeVisible();
}

async function entrarComoAdmin(page: Page) {
  await page.goto(APP_URL);
  await page.getByText('Helena Tavares', { exact: true }).click();
  await expect(page.getByText('Desperdício Acumulado')).toBeVisible();
}

test.describe('Parte 5 (Paulo) — QA-1 RBAC: Master Admin bloqueado na tela rápida', () => {
  test('Tela rápida não oferece acesso ao Master Admin', async ({ page }) => {
    await abrirTelaPin(page);

    await expect(page.getByRole('button', { name: /Acesso CESIC Master/ })).toHaveCount(0);
    await expect(page.getByText('Portal Provedor CESIC Tech')).toHaveCount(0);
  });
});

test.describe('Parte 5 (Paulo) — QA-1 Escape fecha modais e drawers', () => {
  test.beforeEach(async ({ page }) => {
    await entrarComoAdmin(page);
  });

  test('Drawer de desperdício fecha com Escape', async ({ page }) => {
    await page.getByText('Desperdício Acumulado').click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('Modal de importação fecha com Escape', async ({ page }) => {
    await page.getByRole('button', { name: /Estoque & PVPS/ }).click();
    await page.getByRole('button', { name: 'Importar', exact: true }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });
});

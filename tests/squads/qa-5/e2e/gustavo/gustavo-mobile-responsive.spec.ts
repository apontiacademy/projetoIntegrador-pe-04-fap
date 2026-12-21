import { test, expect } from 'playwright/test';

test.use({
  viewport: {
    width: 390,
    height: 844,
  },
});

test.describe('QA-5 - Responsividade Mobile - 390x844', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Acesso rápido disponível no ambiente de QA/HML.
    const adminAccess = page
      .getByRole('button', { name: /Helena Tavares admin/ });

    await expect(adminAccess).toBeVisible({ timeout: 30000 });
    await adminAccess.click();

    // Aguarda o cabeçalho do Backoffice aparecer.
    await expect(
      page.getByRole('button', { name: 'Abrir menu lateral' })
    ).toBeVisible({ timeout: 30000 });
  });

  test('deve manter a página dentro da largura da viewport', async ({
    page,
  }) => {
    const dimensions = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
    }));

    expect(dimensions.viewportWidth).toBe(390);
    expect(dimensions.documentWidth).toBeLessThanOrEqual(
      dimensions.viewportWidth
    );
    expect(dimensions.bodyWidth).toBeLessThanOrEqual(
      dimensions.viewportWidth
    );

    await page.screenshot({
      path: 'test-results/gustavo-mobile-dashboard.png',
      fullPage: true,
    });
  });

  test('deve abrir e fechar o menu lateral pelo botão', async ({ page }) => {
    await page.getByRole('button', { name: 'Abrir menu lateral' }).click();

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toBeVisible();

    const mobileSidebar = page.locator('aside:visible').last();

    await expect(mobileSidebar).toBeVisible();

    const sidebarWidth = await mobileSidebar.evaluate(
      (element) => element.getBoundingClientRect().width
    );

    expect(sidebarWidth).toBeLessThanOrEqual(390 * 0.85);

    await page.screenshot({
      path: 'test-results/gustavo-mobile-menu-open.png',
      fullPage: true,
    });

    await page.getByRole('button', { name: 'Fechar menu' }).click();

    await expect(
      page.getByRole('button', { name: 'Abrir menu lateral' })
    ).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toHaveCount(0);
  });

  test('deve fechar o menu lateral usando a tecla Escape', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Abrir menu lateral' }).click();

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toHaveCount(0);
  });

  test('deve fechar o menu ao clicar no fundo escurecido', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Abrir menu lateral' }).click();

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toBeVisible();

    await page.locator('.fixed.inset-0.bg-slate-900\\/60').click({
      position: { x: 350, y: 400 },
    });

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toHaveCount(0);
  });

  test('deve navegar para Cardápio e fechar o menu mobile', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Abrir menu lateral' }).click();

    const menu = page.locator('aside:visible').last();

    await menu.getByRole('button', { name: /Cardápio & Compras/ }).click();

    await expect(
      page.getByRole('button', { name: 'Fechar menu' })
    ).toHaveCount(0);

    await expect(page.locator('main')).toBeVisible();

    await page.screenshot({
      path: 'test-results/gustavo-mobile-cardapio.png',
      fullPage: true,
    });
  });
});
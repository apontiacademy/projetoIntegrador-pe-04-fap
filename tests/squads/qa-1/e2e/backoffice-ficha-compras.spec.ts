import { test, expect } from '@playwright/test';

const LAB_URL = 'https://lab.gastrocore.cesic.com.br/';
const ADMIN_EMAIL = 'admin@gastrolab.com.br';
const ADMIN_PASSWORD = process.env.GASTROLAB_ADMIN_PASSWORD || 'LabAdmin#2026';

test.describe('QA-1 | Backoffice: Ficha Técnica e Compras', () => {
  test('deve realizar login como Admin, navegar em Fichas Técnicas e acessar Cardápio & Compras', async ({ page }) => {
    // 1. Login com usuário Admin do Lab
    await page.goto(LAB_URL);
    await page.getByRole('textbox', { name: 'nome@empresa.com.br' }).fill(ADMIN_EMAIL);
    await page.getByRole('textbox', { name: '••••••••' }).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Entrar no Sistema' }).click();

    await expect(page.getByRole('button', { name: 'Fichas Técnicas' })).toBeVisible();

    // 2. Ficha Técnica (navegação e filtros de categoria)
    await page.getByRole('button', { name: 'Fichas Técnicas' }).click();
    await page.getByRole('button', { name: 'Principal' }).click();
    await page.getByRole('button', { name: 'Guarnição' }).click();
    await page.getByRole('button', { name: 'Salada' }).click();
    await page.getByRole('button', { name: 'Molho' }).click();
    await page.getByRole('button', { name: 'Sobremesa' }).click();
    await page.getByRole('button', { name: 'Bebida' }).click();
    await page.getByRole('button', { name: 'Lanche' }).click();
    await page.getByRole('button', { name: 'Todas' }).click();

    // 3. Explosão de Compras (acesso ao módulo de Cardápio & Compras)
    await page.getByRole('button', { name: 'Cardápio & Compras' }).click();
    await expect(page).toHaveURL(/lab\.gastrocore\.cesic\.com\.br/);
  });
});

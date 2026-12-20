import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { calculateBatchProduction, getRecipeStation } from '../../../../src/components/kiosk/kioskUtils';
import { defaultRolePermissions, getRoleCapabilities } from '../../../../src/data/permissionsData';
import type { TechnicalSheet, UserRole } from '../../../../src/types';
import { labApiOrigin, openLabApi } from '../lab-api';

const matrix: { role: UserRole; pin: string; backoffice: boolean; kiosk: boolean }[] = [
  { role: 'admin', pin: 'QA3_ADMIN_PIN', backoffice: true, kiosk: true },
  { role: 'gerente', pin: 'QA3_MANAGER_PIN', backoffice: true, kiosk: true },
  { role: 'nutricionista', pin: 'QA3_NUTRI_PIN', backoffice: true, kiosk: true },
  { role: 'estoquista', pin: 'QA3_STOCK_PIN', backoffice: true, kiosk: true },
  { role: 'financeiro', pin: 'QA3_FINANCE_PIN', backoffice: true, kiosk: false },
  { role: 'cozinheiro', pin: 'QA3_COOK_PIN', backoffice: false, kiosk: true },
  { role: 'atendente', pin: 'QA3_SCALE_PIN', backoffice: false, kiosk: true },
];

async function enterPin(page: Page, variable: string) {
  const pin = process.env[variable];
  if (!pin || !/^\d{4}$/.test(pin)) throw new Error('Defina ' + variable + ' no terminal.');
  await page.goto('/');
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  for (const digit of pin) await page.getByRole('button', { name: digit, exact: true }).click();
}

async function protectLab(page: Page, baseURL: string, statusId?: string) {
  await page.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== baseURL && url.origin !== labApiOrigin) return route.abort();
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method())) return route.continue();
    if (!statusId || url.origin !== labApiOrigin || url.pathname !== '/rest/v1/kds_dish_status'
      || req.method() !== 'POST') return route.abort();
    const body = req.postDataJSON();
    const row = Array.isArray(body) ? body[0] : body;
    if (Array.isArray(body) && body.length !== 1 || row?.id !== statusId
      || !['preparando', 'pronto'].includes(row.status)) return route.abort();
    await route.fulfill({ response: await route.fetch({ maxRedirects: 0 }) });
  });
}

test.describe('fila KDS, POP operacional e acessos por papel', () => {
  test('filtra as três praças, confere o POP e avança um prato até Pronto', async ({ page, baseURL }) => {
    test.setTimeout(90_000);
    const api = await openLabApi();
    const tag = 'qa3-jacqueline-' + randomUUID();
    const unit = tag + '-unit';
    const plan = tag + '-plan';
    const date = new Date().toISOString().slice(0, 10);
    const preparation = 'Misturar insumos e conferir ponto de preparo da receita sintética.';
    const dishes: TechnicalSheet[] = (['principal', 'salada', 'sobremesa'] as const).map((category, i) => ({
      id: tag + '-recipe-' + i, title: 'QA Jacqueline ' + category + ' ' + tag.slice(-8), category,
      targetAudience: [], dietaryTags: [], yieldPortions: 10, portionSizeGrams: 200,
      preparationTimeMin: 15, preparationMethod: preparation, cookingFactor: 1,
      ingredients: [{ ingredientId: tag + '-ingredient', ingredientName: 'Insumo sintético QA',
        grossWeight: 2, netWeight: 1.8, correctionFactor: 1.11, unitCost: 3, totalCost: 6 }],
      totalCost: 6, costPerPortion: 0.6, suggestedSellingPrice: 3, marginPercent: 40, allergensSummary: [],
    }));
    const statusId = unit + '__' + date + '__Almoço__' + dishes[0].id;
    const records: { table: string; id: string }[] = [];
    async function insert(table: string, data: { id: string } & Record<string, unknown>) {
      records.push({ table, id: data.id });
      const response = await api.post('/rest/v1/' + table, { data, headers: { Prefer: 'return=minimal' } });
      expect(response.status(), 'criar massa sintética em ' + table).toBe(201);
    }
    async function verifyStatus(status: string) {
      await expect.poll(async () => {
        const response = await api.get('/rest/v1/kds_dish_status', {
          params: { id: 'eq.' + statusId, select: 'status' },
        });
        return response.status() === 200 ? (await response.json())[0]?.status : null;
      }).toBe(status);
    }
    try {
      await insert('kitchen_units', { id: unit, name: 'QA Jacqueline ' + tag.slice(-8), code: tag,
        type: 'industrial', address: 'Massa sintética', manager_name: 'QA', contact_email: 'qa@example.invalid' });
      for (const recipe of dishes) {
        await insert('technical_sheets', { id: recipe.id, title: recipe.title, category: recipe.category,
          yield_portions: recipe.yieldPortions, portion_size_grams: recipe.portionSizeGrams,
          preparation_time_min: recipe.preparationTimeMin, preparation_method: preparation,
          ingredients: recipe.ingredients, target_audience: [], dietary_tags: [], allergens_summary: [],
          cost_per_portion: recipe.costPerPortion, total_cost: recipe.totalCost });
      }
      await insert('daily_menu_plans', { id: plan, unit_id: unit, date_str: date, day_of_week: 'QA',
        shift: 'Almoço', planned_pax: 20, principais_ids: [dishes[0].id],
        saladas_ids: [dishes[1].id], sobremesas_ids: [dishes[2].id] });
      records.push({ table: 'kds_dish_status', id: statusId });

      await protectLab(page, baseURL!, statusId);
      await enterPin(page, 'QA3_ADMIN_PIN');
      await page.getByRole('button', { name: 'Modo Cozinha (KDS)' }).click();
      await page.getByLabel('Selecionar unidade no KDS').selectOption(unit);
      await page.getByRole('button', { name: 'Almoço', exact: true }).click();

      const stations = ['Cozinha Quente', 'Garde-Manger / Fria', 'Copa & Sobremesas'];
      const expectedStations = ['quente', 'fria', 'confeitaria'];
      await page.getByRole('button', { name: 'Todas Praças' }).click();
      for (const recipe of dishes) await expect(page.getByRole('heading', { name: recipe.title })).toBeVisible();
      for (let i = 0; i < stations.length; i++) {
        expect(getRecipeStation(dishes[i])).toBe(expectedStations[i]);
        await page.getByRole('button', { name: stations[i] }).click();
        for (let j = 0; j < dishes.length; j++) {
          await expect(page.getByRole('heading', { name: dishes[j].title })).toHaveCount(i === j ? 1 : 0);
        }
      }

      await page.getByRole('button', { name: stations[0] }).click();
      const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: dishes[0].title }) });
      const batch = calculateBatchProduction(dishes[0], 20, []);
      expect(batch.totalKg).toBe(4);
      expect(batch.scaledIngredients[0].grossKg).toBe(4);
      await card.getByRole('button', { name: 'Ver POP' }).click();
      const drawer = page.getByRole('dialog', { name: /POP Operacional/ });
      await expect(drawer.getByText(preparation, { exact: true })).toBeVisible();
      await expect(drawer.getByText('Insumo sintético QA', { exact: true })).toBeVisible();
      await expect(drawer.getByText('4,00 kg', { exact: true })).toBeVisible();
      await expect(drawer).toContainText('20 PAX');
      await expect(drawer).not.toContainText(/R\s*\$/);
      await drawer.getByRole('button', { name: 'Fechar POP' }).click();

      await card.getByRole('button', { name: 'INICIAR PREPARO' }).click();
      await expect(card.getByText('EM PRODUÇÃO', { exact: true })).toBeVisible();
      await verifyStatus('preparando');
      await card.getByRole('button', { name: 'FINALIZAR / BUMP' }).click();
      await expect(card.getByText('EXPEDIDO / PRONTO', { exact: true })).toBeVisible();
      await verifyStatus('pronto');
    } finally {
      const cleanup: string[] = [];
      try {
        for (const record of records.reverse()) {
          try {
            const response = await api.delete('/rest/v1/' + record.table, { params: { id: 'eq.' + record.id } });
            const check = await api.get('/rest/v1/' + record.table, { params: { id: 'eq.' + record.id, select: 'id' } });
            if (response.status() !== 204 || check.status() !== 200 || (await check.json()).length !== 0) cleanup.push(record.id);
          } catch {
            cleanup.push(record.id);
          }
        }
        expect(cleanup, 'IDs próprios cuja remoção não foi confirmada').toEqual([]);
      } finally {
        await api.dispose();
      }
    }
  });

  for (const profile of matrix) {
    test('valida os shells do perfil ' + profile.role + ' conforme a matriz Lab', async ({ page, baseURL }) => {
      await protectLab(page, baseURL!);
      await enterPin(page, profile.pin);
      const permissions = getRoleCapabilities(null, profile.role, defaultRolePermissions);
      expect(permissions.isFloorOnlyRole).toBe(!profile.backoffice);
      const linkKds = page.getByRole('button', { name: 'Modo Cozinha (KDS)' });
      const fila = page.getByRole('button', { name: 'Fila KDS' });

      if (profile.backoffice) {
        // O cabeçalho/navegação do Backoffice deve ser visível mesmo se o KDS for proibido.
        await expect(page.getByText(/Painel Geral|Cardápio & Compras|Estoque & PVPS/).first()).toBeVisible();
        if (profile.kiosk) {
          await expect(linkKds).toBeVisible();
          await linkKds.click();
          await expect(fila).toBeVisible();
        } else {
          await expect.soft(linkKds).toHaveCount(0);
          if (await linkKds.isVisible()) {
            await linkKds.click();
            await expect(fila).toHaveCount(0);
          }
        }
      } else {
        await expect(fila).toBeVisible();
        await expect(page.getByRole('button', { name: /Backoffice/i })).toHaveCount(0);
        expect(permissions.canViewFinancials).toBe(false);
        await expect(page.locator('body')).not.toContainText(/R\s*\$/);
        await page.getByRole('button', { name: 'Balança Desperdício' }).click();
        await expect(page.getByRole('button', { name: 'Modo Cubas (GN)' })).toBeVisible();
        await expect(page.locator('body')).not.toContainText(/R\s*\$/);
      }
    });
  }
});

import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import {
  computeFC,
  computeCostPerPortion,
  computePriceFromMargin,
} from '../../../../src/utils/recipeMath';
import { openLabApi } from '../lab-api';

test('Admin seleciona unidade, cria e reabre ficha técnica', async ({ page }) => {
  test.setTimeout(120_000);

  const api = await openLabApi();
  const title = `QA3 E2E ${randomUUID()}`;
  let createdId: string | undefined;

  try {
    const unitsResponse = await api.get(
      '/rest/v1/kitchen_units?select=id,name,status&limit=50'
    );
    expect(unitsResponse.ok(), 'Consulta de unidades no HML').toBeTruthy();

    const units = await unitsResponse.json();
    expect(units.length, 'Deve existir ao menos uma unidade').toBeGreaterThan(0);

    const unit = units.find((item: { id: string; name: string; status?: string }) =>
      item.status?.toLowerCase() === 'ativa' ||
      item.status?.toLowerCase() === 'active'
    ) ?? units[0];

    await page.goto('/');
    await page.getByRole('button', { name: /Helena Tavares/i }).click();

    await expect(page.getByText(/Helena Tavares/i).first()).toBeVisible();

    const unitSelector = page.getByLabel(/unidade/i).first();
    await expect(unitSelector).toBeVisible();
    await unitSelector.selectOption(unit.id);

    await page.getByText(/Fichas Técnicas/i).first().click();
    await page.getByRole('button', { name: /Nova Ficha Técnica/i }).click();

    await page.getByLabel('Título da Preparação').fill(title);
    await page.getByLabel('Rendimento (PAX)').fill('10');
    await page.getByLabel('Porção (g)').fill('150');
    await page.getByLabel('Tempo (min)').fill('25');
    await page.getByLabel('Fator Cocção (FCoc)').fill('1.20');

    const grossWeight = page.locator('input[title="Peso Bruto"]').first();
    const netWeight = page.locator('input[title="Peso Líquido"]').first();

    await grossWeight.fill('2');
    await netWeight.fill('1.5');

    await page.getByRole('button', { name: /Criar Ficha Técnica/i }).click();

    await expect(page.getByText(title).first()).toBeVisible();

    let recipes: any[] = [];

    await expect.poll(async () => {
      const response = await api.get(
        `/rest/v1/technical_sheets?select=*&title=eq.${encodeURIComponent(title)}`
      );

      if (!response.ok()) return 0;

      recipes = await response.json();
      return recipes.length;
    }, {
      timeout: 20000,
      message: 'Aguardar persistência da ficha técnica no Supabase HML',
    }).toBe(1);

    const recipe = recipes[0];
    createdId = recipe.id;

    expect(recipe.yield_portions).toBe(10);
    expect(recipe.cooking_factor).toBeCloseTo(1.2, 2);
    expect(recipe.ingredients.length).toBeGreaterThan(0);

    const totalFromIngredients = recipe.ingredients.reduce(
      (sum: number, ingredient: { totalCost: number }) =>
        sum + Number(ingredient.totalCost),
      0
    );

    expect(Number(recipe.total_cost)).toBeCloseTo(totalFromIngredients, 2);

    const expectedFC = computeFC(2, 1.5);
    expect(expectedFC).toBeCloseTo(1.33, 2);

    const expectedCostPerPortion = computeCostPerPortion(
      Number(recipe.total_cost),
      Number(recipe.yield_portions)
    );
    expect(Number(recipe.cost_per_portion)).toBeCloseTo(
      expectedCostPerPortion,
      2
    );

    const expectedPrice = computePriceFromMargin(
      expectedCostPerPortion,
      Number(recipe.margin_percent)
    );
    expect(Number(recipe.suggested_selling_price)).toBeCloseTo(
      expectedPrice,
      2
    );

    await page.getByText(title).first().click();
    await expect(page.getByText(title).last()).toBeVisible();
    await expect(page.getByText(/Custo \/ PAX/i)).toBeVisible();
    await expect(page.getByText(/Custo Lote/i)).toBeVisible();
  } finally {
    if (createdId) {
      const deleteResponse = await api.delete(
        `/rest/v1/technical_sheets?id=eq.${encodeURIComponent(createdId)}`
      );
      expect(deleteResponse.ok(), 'Limpeza da ficha criada pelo teste').toBeTruthy();

      const checkResponse = await api.get(
        `/rest/v1/technical_sheets?select=id&id=eq.${encodeURIComponent(createdId)}`
      );
      expect(await checkResponse.json()).toHaveLength(0);
    }

    await api.dispose();
  }
});


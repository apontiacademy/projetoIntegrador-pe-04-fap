
import { test, expect } from 'playwright/test';
import { computeWeeklyShoppingList } from '../../../../src/components/menu/menuCalendarUtils';
import type { StockBatch } from '../../../../src/types';

const makeBatch = (id: string, expirationDate: string, quantity: number): StockBatch => ({
  id,
  ingredientId: 'ing-1',
  lotNumber: id,
  brand: 'Fornecedor Lab',
  quantity,
  initialQuantity: quantity,
  unitCost: 10,
  expirationDate,
  receivedDate: '2026-12-01',
  supplier: 'Distribuidora Lab',
});

import {
  calculateProteinYield,
  consumeStockPVPS,
  calculateExpirationDiffDays,
  isExpiringSoon,
  isExpired,
} from '../../../../src/domain/stockRules';

// Usa o baseURL do playwright.config.ts (Lab/HML via QA3_WEB_URL), igual no local e no CI.
test.describe('QA-3 | Compras e Requisicao D-1', () => {
 test.beforeEach(async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: /Rafael Costa/i }).click();
  await page.getByRole('button', { name: /Estoque/i }).first().click();

 const abaRequisicoes = page.getByRole('button', {
  name: /Requisições D-1/i
});

await expect(abaRequisicoes).toBeVisible();
await abaRequisicoes.click();
});

  test('deve acessar o modulo de Estoque e Requisicoes D-1', async ({ page }) => {
    await expect(
      page.getByRole('button', {
        name: /Gerar Separação D-1 do Cardápio/i,
      })
    ).toBeVisible();
  });

  test('deve abrir o modal e apresentar insumos calculados', async ({ page }) => {
    await page.getByRole('button', {
      name: /Gerar Separação D-1 do Cardápio/i,
    }).click();

    await expect(
  page.getByRole('combobox', { name: /Cardápio Planejado/i })
).toBeVisible();

    await expect(
      page.getByText(/Insumos Calculados/)
    ).toBeVisible();

  // await page.getByRole('button', { name: 'Requisições D-1', exact: true }).last().click();
  });
});

test.describe('QA-3 | Regras de Estoque e PVPS', () => {
  test('deve consumir primeiro o lote com vencimento mais proximo', () => {
    const lotes: StockBatch[] = [
      makeBatch('L-3', '2027-01-30', 20),
      makeBatch('L-1', '2026-12-20', 10),
      makeBatch('L-2', '2027-01-10', 15),
    ];

    const resultado = consumeStockPVPS(lotes, 12);
expect(resultado.consumedBatches).toHaveLength(2);

expect(resultado.consumedBatches[0].batchId).toBe('L-1');
expect(resultado.consumedBatches[0].quantityConsumed).toBe(10);

expect(resultado.consumedBatches[1].batchId).toBe('L-2');
expect(resultado.consumedBatches[1].quantityConsumed).toBe(2);

expect(resultado.totalConsumed).toBe(12);
expect(resultado.remainingShortage).toBe(0);
  });

  test('deve identificar lote proximo do vencimento em ate sete dias', () => {
    const diasParaVencer = calculateExpirationDiffDays(
      '2026-12-20',
      new Date('2026-12-15T12:00:00')
    );

    expect(diasParaVencer).toBe(5);
    expect(isExpiringSoon(diasParaVencer, 7)).toBe(true);
  });

  test('deve identificar lote vencido', () => {
    const diasParaVencer = calculateExpirationDiffDays(
      '2026-12-10',
      new Date('2026-12-15T12:00:00')
    );

    expect(diasParaVencer).toBeLessThan(0);
    expect(isExpired(diasParaVencer)).toBe(true);
  });

  test('nao deve consumir mais estoque do que existe sem registrar a falta', () => {
    const lotes: StockBatch[] = [
      makeBatch('L-1', '2026-12-20', 5),
      makeBatch('L-2', '2026-12-25', 3),
    ];

    const resultado = consumeStockPVPS(lotes, 12);

    expect(resultado.totalConsumed).toBe(8);
    expect(resultado.remainingShortage).toBe(4);
  });
});

test.describe('QA-3 | Beneficiamento de Proteinas', () => {
  test('deve calcular peso liquido e fator de correcao real', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 40,
      trimLossKg: 3.5,
      rejectLossKg: 1.5,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(35);
    expect(resultado.totalLossKg).toBe(5);
    expect(resultado.lossPercent).toBe(12.5);
    expect(resultado.actualCorrectionFactor).toBe(1.14);
    expect(resultado.status).toBe('dentro_da_meta');
  });



test.describe('QA-3 | Explosao de Compras FC x PAX', () => {
  test('deve calcular a necessidade de compra conforme PAX e fator de correcao', () => {
    const plan = {
      id: 'plan-1',
      unitId: 'unit-1',
      dateStr: '2026-12-16',
      dayOfWeek: 'Quarta-feira',
      shift: 'Almoço',
      plannedPax: 100,
      pricePerPaxContracted: 25,
      principaisIds: ['recipe-1'],
      guarnicoesIds: [],
      basesIds: [],
      saladasIds: [],
      molhosIds: [],
      sobremesasIds: [],
      bebidasIds: [],
      dietasIds: [],
    } as Parameters<typeof computeWeeklyShoppingList>[0][number];

    const recipe = {
      id: 'recipe-1',
      title: 'Frango grelhado',
      yieldPortions: 50,
      ingredients: [
        {
          ingredientId: 'ingredient-1',
          grossWeight: 0.2,
          netWeight: 0.16,
          correctionFactor: 1.25,
        },
      ],
    } as Parameters<typeof computeWeeklyShoppingList>[1][number];

    const ingredient = {
      id: 'ingredient-1',
      name: 'Frango',
      unit: 'kg',
      category: 'carnes',
      unitCost: 12,
      currentStock: 5,
      minStock: 2,
    } as Parameters<typeof computeWeeklyShoppingList>[2][number];

    const resultado = computeWeeklyShoppingList(
      [plan],
      [recipe],
      [ingredient]
    );

    expect(resultado).toHaveLength(1);

    expect(resultado[0].ingredientId).toBe('ingredient-1');
    expect(resultado[0].grossWeightTotal).toBeCloseTo(0.4);
    expect(resultado[0].netWeightTotal).toBeCloseTo(0.32);
    expect(resultado[0].avgCorrectionFactor).toBeCloseTo(1.25);
    expect(resultado[0].estimatedCostTotal).toBeCloseTo(4.8);
    expect(resultado[0].currentStock).toBe(5);
    expect(resultado[0].minStock).toBe(2);
  });
});


  test('deve indicar perda acima do limite permitido', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 40,
      trimLossKg: 8,
      rejectLossKg: 2,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(30);
    expect(resultado.lossPercent).toBe(25);
    expect(resultado.status).toBe('acima_do_limite');
  });

  test('deve calcular o fator de correcao sem peso liquido negativo', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 8,
      rejectLossKg: 5,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(0);
    expect(resultado.actualCorrectionFactor).toBe(1);
  });
});


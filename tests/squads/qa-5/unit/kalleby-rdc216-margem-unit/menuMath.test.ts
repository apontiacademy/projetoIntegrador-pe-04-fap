import { describe, expect, it } from 'vitest';
import type { DailyMenuPlan, Ingredient, TechnicalSheet } from '../../../../../src/types';
import {
  calculateDayCost,
  getCmvColor,
  getMarginColor,
  syncRecipeCostsWithIngredients,
} from '../../../../../src/utils/menuMath';

function makeRecipe(
  id: string,
  costPerPortion: number,
  overrides: Partial<TechnicalSheet> = {}
): TechnicalSheet {
  return {
    id,
    title: `Receita ${id}`,
    category: 'principal',
    targetAudience: ['in_loco'],
    dietaryTags: ['padrao'],
    yieldPortions: 10,
    portionSizeGrams: 200,
    preparationTimeMin: 30,
    preparationMethod: 'Assar',
    cookingFactor: 1,
    ingredients: [],
    totalCost: costPerPortion * 10,
    costPerPortion,
    suggestedSellingPrice: costPerPortion * 2,
    marginPercent: 50,
    allergensSummary: [],
    ...overrides,
  };
}

function makePlan(overrides: Partial<DailyMenuPlan> = {}): DailyMenuPlan {
  return {
    id: 'plan-1',
    unitId: 'unit-1',
    dateStr: '2026-11-30',
    dayOfWeek: 'Segunda-feira',
    shift: 'Almoço',
    plannedPax: 100,
    pricePerPaxContracted: 30,
    principaisIds: [],
    guarnicoesIds: [],
    basesIds: [],
    saladasIds: [],
    molhosIds: [],
    sobremesasIds: [],
    bebidasIds: [],
    dietasIds: [],
    ...overrides,
  };
}

function makeIngredient(id: string, unitCost: number, overrides: Partial<Ingredient> = {}): Ingredient {
  return {
    id,
    name: `Insumo ${id}`,
    category: 'carnes',
    unit: 'kg',
    currentStock: 50,
    minStock: 10,
    unitCost,
    supplier: 'Fornecedor Padrão',
    lotNumber: 'L-01',
    expirationDate: '2026-12-31',
    allergens: [],
    ...overrides,
  };
}

describe('menuMath — calculateDayCost', () => {
  it('deduplica receita repetida entre categorias e calcula custo, receita e margem do dia', () => {
    const recipes = [makeRecipe('rec-dup', 10), makeRecipe('rec-unica', 5)];
    const plan = makePlan({
      plannedPax: 100,
      pricePerPaxContracted: 30,
      principaisIds: ['rec-dup'],
      dietasIds: ['rec-dup'],
      basesIds: ['rec-unica'],
    });

    const result = calculateDayCost(plan, recipes);

    expect(result.costPerPax).toBe(15);
    expect(result.totalDayCost).toBe(1500);
    expect(result.totalDayRevenue).toBe(3000);
    expect(result.marginPercent).toBe(50);
  });

  it('retorna receita total 0 e margem 0% quando preço por PAX é zero ou negativo', () => {
    const recipes = [makeRecipe('rec-1', 8)];
    const plan = makePlan({
      plannedPax: 50,
      pricePerPaxContracted: 0,
      principaisIds: ['rec-1'],
    });

    const result = calculateDayCost(plan, recipes);

    expect(result.totalDayRevenue).toBe(0);
    expect(result.marginPercent).toBe(0);
  });
});

describe('menuMath — getMarginColor e getCmvColor', () => {
  it('classifica semáforo de margem nas faixas e limites do Gherkin', () => {
    expect(getMarginColor(80.7)).toBe('emerald');
    expect(getMarginColor(55.1)).toBe('emerald');
    expect(getMarginColor(55.0)).toBe('amber');
    expect(getMarginColor(30.0)).toBe('amber');
    expect(getMarginColor(29.9)).toBe('rose');
    expect(getMarginColor(0.9)).toBe('rose');
  });

  it('classifica semáforo de CMV nas faixas e limites do Gherkin', () => {
    expect(getCmvColor(32.0)).toBe('emerald');
    expect(getCmvColor(32.1)).toBe('amber');
    expect(getCmvColor(36.0)).toBe('amber');
    expect(getCmvColor(36.1)).toBe('rose');
  });
});

describe('menuMath — syncRecipeCostsWithIngredients', () => {
  it('recalcula custo total, custo por porção e preço sugerido ao alterar custo do insumo', () => {
    const recipe = makeRecipe('ficha-1', 2, {
      yieldPortions: 10,
      marginPercent: 50,
      totalCost: 20,
      costPerPortion: 2,
      suggestedSellingPrice: 4,
      ingredients: [
        {
          ingredientId: 'ing-1',
          ingredientName: 'Alcatra',
          grossWeight: 1,
          netWeight: 1,
          correctionFactor: 1,
          unitCost: 20,
          totalCost: 20,
        },
      ],
    });

    const [updated] = syncRecipeCostsWithIngredients([recipe], [makeIngredient('ing-1', 40)]);

    expect(updated.totalCost).toBe(40);
    expect(updated.costPerPortion).toBe(4);
    expect(updated.suggestedSellingPrice).toBe(8);
  });
});
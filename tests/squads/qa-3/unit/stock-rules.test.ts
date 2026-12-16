

import { describe, it, expect } from 'vitest';
import { computeWeeklyShoppingList } from '../../../../src/components/menu/menuCalendarUtils';
import type {
  DailyMenuPlan,
  TechnicalSheet,
  Ingredient,
} from '../../../../src/types';

describe('Explosão de Compras - FC x PAX', () => {
  const plan: DailyMenuPlan = {
    id: 'plan-1',
    unitId: 'unit-1',
    dateStr: '2026-12-14',
    dayOfWeek: 'Segunda-feira',
    shift: 'Almoço',
    plannedPax: 100,
    pricePerPaxContracted: 15,
    principaisIds: ['recipe-1'],
    guarnicoesIds: [],
    basesIds: [],
    saladasIds: [],
    molhosIds: [],
    sobremesasIds: [],
    bebidasIds: [],
  };

  const recipe: TechnicalSheet = {
    id: 'recipe-1',
    title: 'Frango grelhado',
    category: 'principal',
    targetAudience: ['all'],
    dietaryTags: ['padrao'],
    yieldPortions: 50,
    portionSizeGrams: 200,
    preparationTimeMin: 30,
    preparationMethod: 'Grelhar',
    cookingFactor: 1,
    ingredients: [
      {
        ingredientId: 'ingredient-1',
        ingredientName: 'Frango',
        grossWeight: 0.2,
        netWeight: 0.16,
        correctionFactor: 1.25,
        unitCost: 10,
        totalCost: 2,
      },
    ],
    totalCost: 100,
    costPerPortion: 2,
    suggestedSellingPrice: 15,
    marginPercent: 50,
    allergensSummary: [],
  };

  const ingredient: Ingredient = {
    id: 'ingredient-1',
    name: 'Frango',
    category: 'carnes',
    unit: 'kg',
    currentStock: 5,
    minStock: 2,
    unitCost: 12,
    supplier: 'Fornecedor Teste',
    lotNumber: 'LOTE-001',
    expirationDate: '2027-01-30',
    allergens: [],
  };

  it('deve calcular a quantidade necessária conforme FC x PAX', () => {
    const result = computeWeeklyShoppingList(
      [plan],
      [recipe],
      [ingredient],
    );

    expect(result).toHaveLength(1);
    expect(result[0].ingredientId).toBe('ingredient-1');
    expect(result[0].grossWeightTotal).toBeCloseTo(0.4);
    expect(result[0].netWeightTotal).toBeCloseTo(0.32);
    expect(result[0].avgCorrectionFactor).toBeCloseTo(1.25);
  });

  it('deve utilizar o custo unitário cadastrado no estoque', () => {
    const result = computeWeeklyShoppingList(
      [plan],
      [recipe],
      [ingredient],
    );

    expect(result[0].estimatedCostTotal).toBeCloseTo(4.8);
  });

  it('deve considerar o estoque atual na explosão de compras', () => {
    const result = computeWeeklyShoppingList(
      [plan],
      [recipe],
      [ingredient],
    );

    expect(result[0].currentStock).toBe(5);
    expect(result[0].minStock).toBe(2);
  });
});

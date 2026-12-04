import { describe, expect, it } from 'vitest';
import type { DailyMenuPlan, TechnicalSheet } from '../../../../src/types';
import { calculateDayCost, getCmvColor, getMarginColor } from '../../../../src/utils/menuMath';

const plano: DailyMenuPlan = {
  id: 'hospital-almoco', unitId: 'unit-hospitalar', dateStr: '2026-11-23',
  dayOfWeek: 'Segunda-feira', shift: 'Almoço', plannedPax: 320, pricePerPaxContracted: 18.9,
  principaisIds: ['prato'], guarnicoesIds: ['pure'], basesIds: [], saladasIds: [],
  molhosIds: [], sobremesasIds: [], bebidasIds: [],
};

function ficha(id: string, title: string, costPerPortion: number): TechnicalSheet {
  return {
    id, title, costPerPortion, category: 'guarnicao', targetAudience: [], dietaryTags: [],
    yieldPortions: 1, portionSizeGrams: 100, preparationTimeMin: 15, preparationMethod: '',
    cookingFactor: 1, ingredients: [], totalCost: costPerPortion,
    suggestedSellingPrice: 0, marginPercent: 0, allergensSummary: [],
  };
}
const fichas = [ficha('prato', 'Prato principal', 6.70), ficha('pure', 'Purê', 0.65)];

describe('calculateDayCost', () => {
  it('U1 soma fichas distintas e calcula custo, receita e margem do turno', () => {
    const resultado = calculateDayCost(plano, fichas);
    expect(resultado.costPerPax).toBeCloseTo(7.35, 8);
    expect(resultado.totalDayCost).toBeCloseTo(2352, 8);
    expect(resultado.totalDayRevenue).toBeCloseTo(6048, 8);
    expect(resultado.marginPercent).toBeCloseTo(61.111111, 5);
  });
  it('U2 conta o mesmo ID apenas uma vez entre guarnições e dietas', () => {
    const resultado = calculateDayCost({ ...plano, dietasIds: ['pure'] }, fichas);
    expect(resultado.costPerPax).toBeCloseTo(7.35, 8);
    expect(resultado.totalDayCost).toBeCloseTo(2352, 8);
  });
  it('U3 preserva receitas com o mesmo título e IDs diferentes', () => {
    const resultado = calculateDayCost({ ...plano, dietasIds: ['pure-b'] },
      [...fichas, ficha('pure-b', 'Purê', 0.75)]);
    expect(resultado.costPerPax).toBeCloseTo(8.10, 8);
  });
});

describe('getMarginColor', () => {
  it.each([
    [29.99, 'rose'], [30, 'amber'],
    [55, 'amber'], [55.01, 'emerald'],
  ] as const)('M • margem %s por cento retorna %s', (percentual, cor) => {
    expect(getMarginColor(percentual)).toBe(cor);
  });
});

describe('getCmvColor', () => {
  it.each([
    [32, 'emerald'], [32.01, 'amber'],
    [36, 'amber'], [36.01, 'rose'],
  ] as const)('V • CMV %s por cento retorna %s', (percentual, cor) => {
    expect(getCmvColor(percentual)).toBe(cor);
  });
});

import type { DailyMenuPlan, TechnicalSheet } from '@/src/types';

/**
 * Fábricas de dados de teste para menuMath.ts.
 * O prefixo "_" e a ausência de ".test" evitam que o Vitest trate este arquivo como teste.
 */

/** Receita mínima válida; só o costPerPortion importa para o cálculo do dia. */
export const makeRecipe = (id: string, costPerPortion: number): TechnicalSheet => ({
  id,
  title: `Receita ${id}`,
  category: 'principal',
  targetAudience: [],
  dietaryTags: ['padrao'],
  yieldPortions: 1,
  portionSizeGrams: 100,
  preparationTimeMin: 10,
  preparationMethod: 'Preparo de teste',
  cookingFactor: 1,
  ingredients: [],
  totalCost: costPerPortion,
  costPerPortion,
  suggestedSellingPrice: costPerPortion * 2,
  marginPercent: 50,
  allergensSummary: [],
});

/** Plano do dia vazio: 100 PAX a R$ 10,00. Sobrescreva só o que o teste precisa. */
export const makePlan = (overrides: Partial<DailyMenuPlan> = {}): DailyMenuPlan => ({
  id: 'plan-teste',
  unitId: 'unit-industrial',
  dateStr: '2026-12-01',
  dayOfWeek: 'Terça-feira',
  shift: 'Almoço',
  plannedPax: 100,
  pricePerPaxContracted: 10,
  principaisIds: [],
  guarnicoesIds: [],
  basesIds: [],
  saladasIds: [],
  molhosIds: [],
  sobremesasIds: [],
  bebidasIds: [],
  dietasIds: [],
  ...overrides,
});

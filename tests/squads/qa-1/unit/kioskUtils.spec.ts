
import { describe, it, expect } from 'vitest';

import {
  KITCHEN_EQUIPMENTS,
  isTemperatureCompliant,
  getRecipeStation,
  calculateBatchProduction,
  estimateRecipeCostPerKg,
  estimateMealsLost,
  extractPlanDishEntries,
  formatElapsedClock,
  getElapsedMinutes,
  ALL_MEAL_SHIFTS,
} from '../../../../src/components/kiosk/kioskUtils';

import type {
  Ingredient,
  TechnicalSheet,
  DailyMenuPlan,
} from '../../../../src/types';

const createRecipe = (
  overrides: Partial<TechnicalSheet> = {},
): TechnicalSheet =>
  ({
    id: 'recipe-1',
    name: 'Arroz branco',
    category: 'principal',
    yieldPortions: 10,
    portionSizeGrams: 400,
    costPerPortion: 0,
    ingredients: [
      {
        ingredientId: 'ingredient-1',
        ingredientName: 'Arroz',
        grossWeight: 1.25,
        netWeight: 1,
        unitCost: 10,
      },
    ],
    ...overrides,
  }) as TechnicalSheet;

const createIngredient = (
  overrides: Partial<Ingredient> = {},
): Ingredient =>
  ({
    id: 'ingredient-1',
    name: 'Arroz',
    unit: 'kg',
    currentStock: 2,
    unitCost: 10,
    ...overrides,
  }) as Ingredient;

describe('kioskUtils', () => {
  describe('isTemperatureCompliant', () => {
    it('deve disponibilizar os equipamentos cadastrados', () => {
      expect(KITCHEN_EQUIPMENTS).toHaveLength(6);
    });

    it('deve aprovar temperatura adequada em equipamento quente', () => {
      const result = isTemperatureCompliant(
        'Balcão Térmico / Banho-Maria',
        65,
      );

      expect(result.compliant).toBe(true);
      expect(result.equipmentType).toBe('quente');
    });

    it('deve reprovar temperatura abaixo do limite para equipamento quente', () => {
      const result = isTemperatureCompliant(
        'Balcão Térmico / Banho-Maria',
        55,
      );

      expect(result.compliant).toBe(false);
      expect(result.equipmentType).toBe('quente');
    });

    it('deve aprovar temperatura adequada em equipamento frio', () => {
      const result = isTemperatureCompliant(
        'Câmara Fria 01 (Proteínas)',
        4,
      );

      expect(result.compliant).toBe(true);
      expect(result.equipmentType).toBe('frio');
    });

    it('deve reprovar temperatura acima do limite para equipamento frio', () => {
      const result = isTemperatureCompliant(
        'Câmara Fria 01 (Proteínas)',
        6,
      );

      expect(result.compliant).toBe(false);
      expect(result.equipmentType).toBe('frio');
    });

    it('deve utilizar o tipo informado quando não identificar o equipamento', () => {
      const result = isTemperatureCompliant(
        'Equipamento desconhecido',
        4,
        'frio',
      );

      expect(result.equipmentType).toBe('frio');
      expect(result.compliant).toBe(true);
    });
  });

  describe('getRecipeStation', () => {
    it('deve direcionar saladas para a estação fria', () => {
      const recipe = createRecipe({ category: 'salada' });

      expect(getRecipeStation(recipe)).toBe('fria');
    });

    it('deve direcionar sobremesas para confeitaria', () => {
      const recipe = createRecipe({ category: 'sobremesa' });

      expect(getRecipeStation(recipe)).toBe('confeitaria');
    });

    it('deve direcionar receitas principais para a estação quente', () => {
      const recipe = createRecipe({ category: 'principal' });

      expect(getRecipeStation(recipe)).toBe('quente');
    });

    it('deve considerar o tipo de refeição para definir a estação', () => {
      const recipe = createRecipe({ category: 'principal' });

      expect(getRecipeStation(recipe, 'saladasIds')).toBe('fria');
      expect(getRecipeStation(recipe, 'bebidasIds')).toBe('confeitaria');
    });
  });

  describe('calculateBatchProduction', () => {
    it('deve calcular a produção proporcional ao número de pessoas', () => {
      const recipe = createRecipe();
      const ingredient = createIngredient();

      const result = calculateBatchProduction(recipe, 20, [ingredient]);

      expect(result.plannedPax).toBe(20);
      expect(result.scaleFactor).toBe(2);
      expect(result.totalKg).toBe(8);
    });

    it('deve calcular a quantidade de cubas GN necessárias', () => {
      const recipe = createRecipe();

      const result = calculateBatchProduction(recipe, 20, []);

      expect(result.gnPansCount).toBe(2);
      expect(result.gnLabel).toBe('2 GN 1/1');
    });

    it('deve identificar alerta quando o estoque é insuficiente', () => {
      const recipe = createRecipe();
      const ingredient = createIngredient({ currentStock: 1 });

      const result = calculateBatchProduction(recipe, 20, [ingredient]);

      expect(result.scaledIngredients[0].grossKg).toBe(2.5);
      expect(result.scaledIngredients[0].hasStockAlert).toBe(true);
    });

    it('deve considerar pelo menos uma pessoa no planejamento', () => {
      const recipe = createRecipe();

      const result = calculateBatchProduction(recipe, 0, []);

      expect(result.plannedPax).toBe(1);
      expect(result.scaleFactor).toBe(0.1);
    });
  });

  describe('estimateRecipeCostPerKg', () => {
    it('deve retornar o custo padrão quando não existe receita', () => {
      expect(estimateRecipeCostPerKg(undefined, [])).toBe(22.5);
    });

    it('deve calcular o custo por kg usando o custo por porção', () => {
      const recipe = createRecipe({
        costPerPortion: 8,
        portionSizeGrams: 200,
      });

      expect(estimateRecipeCostPerKg(recipe, [])).toBe(40);
    });

    it('deve calcular o custo por kg utilizando os ingredientes', () => {
      const recipe = createRecipe();
      const ingredient = createIngredient({ unitCost: 10 });

      expect(estimateRecipeCostPerKg(recipe, [ingredient])).toBe(3.13);
    });

    it('deve utilizar o custo padrão quando não houver custo calculável', () => {
      const recipe = createRecipe({
        ingredients: [],
        yieldPortions: 0,
      });

      expect(estimateRecipeCostPerKg(recipe, [])).toBe(22.5);
    });
  });

  describe('estimateMealsLost', () => {
    it('deve calcular a quantidade estimada de refeições perdidas', () => {
      expect(estimateMealsLost(2, 400)).toBe(5);
    });

    it('deve retornar zero para peso negativo ou igual a zero', () => {
      expect(estimateMealsLost(0)).toBe(0);
      expect(estimateMealsLost(-2)).toBe(0);
    });

    it('deve considerar uma porção mínima de 100 gramas', () => {
      expect(estimateMealsLost(0.1, 50)).toBe(1);
    });
  });

  describe('extractPlanDishEntries', () => {
    it('deve retornar lista vazia quando não existe planejamento', () => {
      expect(extractPlanDishEntries(undefined, [])).toEqual([]);
    });

    it('deve extrair receitas válidas do planejamento', () => {
      const recipe = createRecipe();

      const plan = {
        principaisIds: ['recipe-1'],
      } as DailyMenuPlan;

      const result = extractPlanDishEntries(plan, [recipe]);

      expect(result).toHaveLength(1);
      expect(result[0].recipe.id).toBe('recipe-1');
      expect(result[0].slotLabel).toBe('Prato Principal');
      expect(result[0].station).toBe('quente');
    });

    it('não deve adicionar receitas duplicadas ou inexistentes', () => {
      const recipe = createRecipe();

      const plan = {
        principaisIds: ['recipe-1', 'recipe-inexistente'],
        guarnicoesIds: ['recipe-1'],
      } as DailyMenuPlan;

      const result = extractPlanDishEntries(plan, [recipe]);

      expect(result).toHaveLength(1);
    });

    it('deve direcionar saladas para a estação fria', () => {
      const recipe = createRecipe({ category: 'salada' });

      const plan = {
        saladasIds: ['recipe-1'],
      } as DailyMenuPlan;

      const result = extractPlanDishEntries(plan, [recipe]);

      expect(result[0].station).toBe('fria');
      expect(result[0].slotLabel).toBe('Salada / Garde-Manger');
    });
  });

  describe('formatElapsedClock', () => {
    it('deve formatar o tempo decorrido em minutos e segundos', () => {
      const result = formatElapsedClock(
        '2026-11-30T10:00:00',
        Date.parse('2026-11-30T10:02:35'),
      );

      expect(result).toBe('02:35');
    });

    it('deve retornar 00:00 quando a data não for informada ou for inválida', () => {
      expect(formatElapsedClock()).toBe('00:00');
      expect(formatElapsedClock('data-invalida')).toBe('00:00');
    });

    it('não deve apresentar tempo negativo', () => {
      const result = formatElapsedClock(
        '2026-11-30T10:05:00',
        Date.parse('2026-11-30T10:00:00'),
      );

      expect(result).toBe('00:00');
    });
  });

  describe('getElapsedMinutes', () => {
    it('deve calcular os minutos decorridos', () => {
      const result = getElapsedMinutes(
        '2026-11-30T10:00:00',
        Date.parse('2026-11-30T10:05:00'),
      );

      expect(result).toBe(5);
    });

    it('deve retornar zero quando a data não for informada ou for inválida', () => {
      expect(getElapsedMinutes()).toBe(0);
      expect(getElapsedMinutes('data-invalida')).toBe(0);
    });

    it('não deve retornar minutos negativos', () => {
      const result = getElapsedMinutes(
        '2026-11-30T10:05:00',
        Date.parse('2026-11-30T10:00:00'),
      );

      expect(result).toBe(0);
    });
  });

  describe('ALL_MEAL_SHIFTS', () => {
    it('deve disponibilizar todos os turnos de refeição', () => {
      expect(ALL_MEAL_SHIFTS).toEqual([
        'Desjejum',
        'Almoço',
        'Coffee Break',
        'Jantar',
        'Ceia',
      ]);
    });
  });
});

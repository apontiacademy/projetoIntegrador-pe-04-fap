import { describe, expect, it } from 'vitest';
import {
  calculateDayCost,
  getCmvColor,
  getMarginColor,
} from '../../../../src/utils/menuMath';

describe('menuMath — Cálculos de cardápio', () => {
  describe('calculateDayCost', () => {
    it('calcula costPerPax, totalDayCost, totalDayRevenue e marginPercent corretamente', () => {
      const plan = {
        principaisIds: ['r1'],
        guarnicoesIds: ['r2'],
        basesIds: [],
        saladasIds: [],
        molhosIds: [],
        plannedPax: 100,
        pricePerPaxContracted: 30,
      };

      const recipes = [
        { id: 'r1', costPerPortion: 6 },
        { id: 'r2', costPerPortion: 4 },
      ];

      // costPerPax = 6 + 4 = 10
      // totalDayCost = 10 * 100 = 1000
      // totalDayRevenue = 30 * 100 = 3000
      // marginPercent = ((3000 - 1000) / 3000) * 100 = 66.666...
      const result = calculateDayCost(plan as never, recipes as never);

      expect(result.costPerPax).toBeCloseTo(10, 2);
      expect(result.totalDayCost).toBeCloseTo(1000, 2);
      expect(result.totalDayRevenue).toBeCloseTo(3000, 2);
      expect(result.marginPercent).toBeCloseTo(66.67, 2);
    });

    it('deduplica IDs repetidos entre categorias para evitar contagem dupla', () => {
      const plan = {
        principaisIds: ['r1', 'r2'],
        guarnicoesIds: ['r2'], // duplicado com principaisIds
        basesIds: ['r1'],      // duplicado com principaisIds
        saladasIds: [],
        molhosIds: [],
        plannedPax: 50,
        pricePerPaxContracted: 25,
      };

      const recipes = [
        { id: 'r1', costPerPortion: 5 },
        { id: 'r2', costPerPortion: 3 },
      ];

      // Apenas r1 (5) + r2 (3) = 8 por PAX; 8 * 50 = 400
      const result = calculateDayCost(plan as never, recipes as never);

      expect(result.costPerPax).toBeCloseTo(8, 2);
      expect(result.totalDayCost).toBeCloseTo(400, 2);
    });

    it('retorna marginPercent igual a 0 quando totalDayRevenue é 0', () => {
      const plan = {
        principaisIds: ['r1'],
        guarnicoesIds: [],
        basesIds: [],
        saladasIds: [],
        molhosIds: [],
        plannedPax: 20,
        pricePerPaxContracted: 0,
      };

      const recipes = [{ id: 'r1', costPerPortion: 4 }];

      const result = calculateDayCost(plan as never, recipes as never);

      expect(result.costPerPax).toBeCloseTo(4, 2);
      expect(result.totalDayCost).toBeCloseTo(80, 2);
      expect(result.totalDayRevenue).toBe(0);
      expect(result.marginPercent).toBe(0);
    });
  });

  describe('getMarginColor', () => {
    it('retorna "emerald" quando marginPercent é maior que 55', () => {
      expect(getMarginColor(56)).toBe('emerald');
      expect(getMarginColor(70)).toBe('emerald');
    });

    it('retorna "amber" quando marginPercent está entre 30 e 55 (inclusive)', () => {
      expect(getMarginColor(30)).toBe('amber');
      expect(getMarginColor(45)).toBe('amber');
      expect(getMarginColor(55)).toBe('amber');
    });

    it('retorna "rose" quando marginPercent é menor que 30', () => {
      expect(getMarginColor(29.9)).toBe('rose');
      expect(getMarginColor(10)).toBe('rose');
      expect(getMarginColor(-5)).toBe('rose');
    });
  });

  describe('getCmvColor', () => {
    it('retorna "emerald" quando cmvPercent é menor ou igual a 32', () => {
      expect(getCmvColor(20)).toBe('emerald');
      expect(getCmvColor(32)).toBe('emerald');
    });

    it('retorna "amber" quando cmvPercent é maior que 32 e até 36', () => {
      expect(getCmvColor(32.1)).toBe('amber');
      expect(getCmvColor(35)).toBe('amber');
      expect(getCmvColor(36)).toBe('amber');
    });

    it('retorna "rose" quando cmvPercent é maior que 36', () => {
      expect(getCmvColor(36.1)).toBe('rose');
      expect(getCmvColor(45)).toBe('rose');
    });
  });
});

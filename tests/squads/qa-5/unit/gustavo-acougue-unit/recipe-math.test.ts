
import { describe, it, expect } from 'vitest';
import {
  computeFC,
  computeCookingFactor,
  computeCostPerPortion,
} from '../../../../../src/utils/recipeMath';

describe('Cálculos matemáticos - Açougue e Fichas Técnicas', () => {
  describe('computeFC - Fator de Correção', () => {
    it('deve calcular o fator de correção pelo peso bruto e líquido', () => {
      expect(computeFC(22, 19)).toBeCloseTo(1.1579, 4);
    });

    it('deve retornar 1 quando o peso líquido for zero', () => {
      expect(computeFC(10, 0)).toBe(1);
    });
  });

  describe('computeCookingFactor - Fator de Cocção', () => {
    it('deve calcular o fator de cocção', () => {
      expect(computeCookingFactor(15, 20)).toBe(0.75);
    });

    it('deve retornar 1 quando o peso cru for zero', () => {
      expect(computeCookingFactor(15, 0)).toBe(1);
    });
  });

  describe('computeCostPerPortion - Custo por Porção', () => {
    it('deve calcular o custo individual de cada porção', () => {
      expect(computeCostPerPortion(450, 50)).toBe(9);
    });

    it('deve retornar zero quando a quantidade de porções for zero', () => {
      expect(computeCostPerPortion(450, 0)).toBe(0);
    });
  });
});

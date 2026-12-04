
import { describe, expect, it } from 'vitest';

import {
  computeFC,
  computeCookingFactor,
  computeCostPerPortion,
} from '../../../../src/utils/recipeMath';

describe('Cálculos de fichas técnicas e receitas', () => {
  describe('Fator de Correção (FC)', () => {
    it('deve calcular o fator de correção da carne após a limpeza', () => {
      const resultado = computeFC(10, 8);

      expect(resultado).toBe(1.25);
    });

    it('deve retornar 1 quando o peso líquido for zero', () => {
      const resultado = computeFC(10, 0);

      expect(resultado).toBe(1);
    });
  });

  describe('Fator de Cocção (FCoc)', () => {
    it('deve calcular a alteração do peso após o cozimento', () => {
      const resultado = computeCookingFactor(6, 8);

      expect(resultado).toBe(0.75);
    });

    it('deve retornar 1 quando o peso cru for zero', () => {
      const resultado = computeCookingFactor(6, 0);

      expect(resultado).toBe(1);
    });
  });

  describe('Custo por porção', () => {
    it('deve calcular o custo de cada porção', () => {
      const resultado = computeCostPerPortion(240, 40);

      expect(resultado).toBe(6);
    });

    it('deve retornar zero quando não houver porções', () => {
      const resultado = computeCostPerPortion(240, 0);

      expect(resultado).toBe(0);
    });
  });
});

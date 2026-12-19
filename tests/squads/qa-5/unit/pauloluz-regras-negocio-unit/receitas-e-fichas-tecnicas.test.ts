import { describe, expect, it } from 'vitest';
import { computeCookingFactor, computeCostPerPortion, computeFC } from '../../../../../src/utils/recipeMath';

describe('Receitas e fichas técnicas', () => {
  describe('computeFC', () => {
    it('retorna o fator neutro quando o peso líquido é negativo', () => {
      // Com peso bruto positivo, a divisão produziria um fator negativo.
      expect(computeFC(10, -2)).toBe(1);
    });
  });

  describe('computeCookingFactor', () => {
    it('retorna o fator neutro quando o peso cru é negativo', () => {
      // O peso cru é o divisor e precisa ser positivo para calcular o fator.
      expect(computeCookingFactor(8, -2)).toBe(1);
    });
  });

  describe('computeCostPerPortion', () => {
    it('mantém a precisão do custo por porção quando a divisão é fracionária', () => {
      // Dividir 10 em 3 resulta em 3,333..., antes de qualquer formatação monetária.
      expect(computeCostPerPortion(10, 3)).toBeCloseTo(3.333333, 6);
    });

    it('retorna zero quando a quantidade de porções é negativa', () => {
      // Com custo positivo, o resultado zero confirma que o rendimento inválido bloqueia a divisão.
      expect(computeCostPerPortion(45, -5)).toBe(0);
    });
  });
});

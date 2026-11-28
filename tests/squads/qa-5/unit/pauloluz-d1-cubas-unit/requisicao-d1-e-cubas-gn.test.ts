import { describe, it, expect } from 'vitest';
import { calculateGastronormWeight, computePendingQuantity } from '../../../../../src/domain/stockRules';

describe('Requisição D-1, Compras e Modo Cubas GN', () => {
  describe('computePendingQuantity', () => {
    it('calcula o saldo de uma entrega parcial', () => {
      expect(computePendingQuantity(10, 4)).toBe(6);
    });

    it('mantém toda a quantidade pendente quando nada foi entregue', () => {
      expect(computePendingQuantity(10, 0)).toBe(10);
    });

    it('zera a pendência quando a entrega é completa', () => {
      expect(computePendingQuantity(10, 10)).toBe(0);
    });

    it('zera a pendência quando a entrega supera a solicitação', () => {
      expect(computePendingQuantity(10, 12)).toBe(0);
    });

    it('arredonda a pendência para três casas decimais', () => {
      expect(computePendingQuantity(2.3456, 1.1)).toBeCloseTo(1.246, 4);
    });

    it('trata a quantidade solicitada negativa ou NaN como zero', () => {
      expect(computePendingQuantity(-2, 0)).toBe(0);
      expect(computePendingQuantity(NaN, 0)).toBe(0);
    });

    it('trata a quantidade entregue negativa ou NaN como zero', () => {
      expect(computePendingQuantity(10, -2)).toBe(10);
      expect(computePendingQuantity(10, NaN)).toBe(10);
    });
  });

  describe('calculateGastronormWeight', () => {
    it('multiplica a quantidade de cubas pelo peso médio por cuba', () => {
      expect(calculateGastronormWeight(2, 3)).toBe(6);
    });

    it('aceita contagem fracionária e peso médio decimal', () => {
      expect(calculateGastronormWeight(1.5, 2.5)).toBeCloseTo(3.75, 3);
    });

    it('arredonda o peso total para duas casas decimais', () => {
      expect(calculateGastronormWeight(1.5, 2.25)).toBeCloseTo(3.38, 3);
    });

    it('retorna zero quando a quantidade ou o peso médio é zero', () => {
      expect(calculateGastronormWeight(0, 3)).toBe(0);
      expect(calculateGastronormWeight(2, 0)).toBe(0);
    });

    it('trata a quantidade negativa ou NaN como zero', () => {
      expect(calculateGastronormWeight(-2, 3)).toBe(0);
      expect(calculateGastronormWeight(NaN, 3)).toBe(0);
    });

    it('trata o peso médio negativo ou NaN como zero', () => {
      expect(calculateGastronormWeight(2, -3)).toBe(0);
      expect(calculateGastronormWeight(2, NaN)).toBe(0);
    });
  });
});

import { describe, it, expect } from 'vitest';
import { computePendingQuantity } from '../../../../src/domain/stockRules';

describe('Requisições de Estoque', () => {
  describe('computePendingQuantity', () => {
    it('CT301 - retorna zero quando toda a quantidade foi entregue', () => {
      expect(computePendingQuantity(10, 10)).toBe(0);
    });

    it('CT302 - calcula a quantidade que ainda falta entregar', () => {
      expect(computePendingQuantity(10, 6)).toBe(4);
    });

    it('CT303 - retorna zero quando a entrega é maior que o solicitado', () => {
      expect(computePendingQuantity(10, 12)).toBe(0);
    });

    it('CT304 - não retorna pendência para quantidades negativas', () => {
      expect(computePendingQuantity(-5, 0)).toBe(0);
    });

    it('CT305 - arredonda o resultado para três casas decimais', () => {
      expect(computePendingQuantity(2.4567, 1.1234)).toBe(1.333);
    });
  });
});
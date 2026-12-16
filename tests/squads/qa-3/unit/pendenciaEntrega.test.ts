import { describe, expect, it } from 'vitest';
import { computePendingQuantity } from '../../../../src/domain/stockRules';

describe('computePendingQuantity — quanto falta entregar de um pedido', () => {
  it.each([
    [10, 4, 6],
    [10, 10, 0],
    [5.5, 2.25, 3.25],
  ])('E • pedido de %s com %s entregue: faltam %s', (pedido, entregue, falta) => {
    expect(computePendingQuantity(pedido, entregue)).toBe(falta);
  });

  it('E1 entrega acima do pedido não gera falta negativa', () => {
    expect(computePendingQuantity(10, 12)).toBe(0);
  });

  it('E2 arredonda para 3 casas e evita erro de ponto flutuante', () => {
    expect(computePendingQuantity(0.3, 0.1)).toBe(0.2);
    expect(computePendingQuantity(1, 0.3333)).toBe(0.667);
  });

  it('E3 pedido negativo é tratado como zero', () => {
    expect(computePendingQuantity(-5, 0)).toBe(0);
  });

  it('E4 entrega negativa ou inválida é tratada como nada entregue', () => {
    expect(computePendingQuantity(8, -2)).toBe(8);
    expect(computePendingQuantity(8, Number.NaN)).toBe(8);
  });
});

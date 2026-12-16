import { describe, expect, it } from 'vitest';
import { calculateGastronormWeight } from '../../../../src/domain/stockRules';

describe('calculateGastronormWeight — quanto pesam as cubas juntas', () => {
  it.each([
    [3, 4.5, 13.5],
    [1, 2.75, 2.75],
    [0, 4.5, 0],
  ])('G • %s cuba(s) de %s kg pesam %s kg', (cubas, pesoMedio, total) => {
    expect(calculateGastronormWeight(cubas, pesoMedio)).toBe(total);
  });

  it('G1 evita erro de ponto flutuante', () => {
    expect(calculateGastronormWeight(3, 0.1)).toBe(0.3);
  });

  it('G2 arredonda o total para 2 casas', () => {
    expect(calculateGastronormWeight(3, 1.333)).toBe(4);
  });

  it('G3 quantidade ou peso negativo resulta em zero', () => {
    expect(calculateGastronormWeight(-2, 4.5)).toBe(0);
    expect(calculateGastronormWeight(2, -4.5)).toBe(0);
  });

  it('G4 valor inválido resulta em zero', () => {
    expect(calculateGastronormWeight(Number.NaN, 4.5)).toBe(0);
    expect(calculateGastronormWeight(3, Number.NaN)).toBe(0);
  });
});

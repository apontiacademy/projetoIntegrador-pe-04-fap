// Cobre: kds-chao-fabrica.feature

import { describe, it, expect } from 'vitest';
import { calculateGastronormWeight } from '../../../../src/domain/stockRules';

describe('calculateGastronormWeight', () => {
  it.each([
    ['CT416', 3, 4.5, 13.5],
    ['CT417', 1, 2.35, 2.35],
    ['CT418', 3, 1.333, 4],
  ] as const)('%s - %s cubas de %s kg pesam %s kg', (_ct, cubas, pesoPorCuba, pesoEsperado) => {
    expect(calculateGastronormWeight(cubas, pesoPorCuba)).toBe(pesoEsperado);
  });

  it.each([
    ['CT419', 0, 4.5],
    ['CT420', 3, 0],
    ['CT421', -2, 4.5],
    ['CT422', 3, -1],
    ['CT423', Number.NaN, 4.5],
  ] as const)('%s - entrada zero, negativa ou inválida resulta em 0 kg (%s cubas de %s kg)', (_ct, cubas, pesoPorCuba) => {
    expect(calculateGastronormWeight(cubas, pesoPorCuba)).toBe(0);
  });
});

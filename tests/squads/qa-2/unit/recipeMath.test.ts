// Cobre: fichas-tecnicas-precificacao.feature

import { describe, it, expect } from 'vitest';
import {
  computeFC,
  computeCookingFactor,
  computeCostPerPortion,
} from '../../../../src/utils/recipeMath';

describe('computeFC', () => {
  it.each([
    ['CT001', 1.2, 1, 1.2],
    ['CT002', 5, 4, 1.25],
    ['CT003', 1, 1, 1],
  ] as const)('%s - calcula o FC dividindo o peso bruto pelo líquido', (_ct, bruto, liquido, fcEsperado) => {
    expect(computeFC(bruto, liquido)).toBeCloseTo(fcEsperado);
  });

  it.each([
    ['CT004', 0],
    ['CT005', -2],
  ] as const)('%s - retorna 1 quando o peso líquido é zero ou negativo', (_ct, liquido) => {
    expect(computeFC(5, liquido)).toBe(1);
  });

  it('CT006 - peso líquido maior que o bruto gera FC menor que 1', () => {
    expect(computeFC(4, 5)).toBeCloseTo(0.8);
  });
});

describe('computeCookingFactor', () => {
  it.each([
    ['CT007', 0.7, 1, 0.7],
    ['CT008', 2.5, 1, 2.5],
  ] as const)('%s - calcula o fator de cocção (peso cozido / peso cru)', (_ct, cozido, cru, fatorEsperado) => {
    expect(computeCookingFactor(cozido, cru)).toBeCloseTo(fatorEsperado);
  });

  it.each([
    ['CT009', 0],
    ['CT010', -1],
  ] as const)('%s - retorna 1 quando o peso cru é zero ou negativo', (_ct, cru) => {
    expect(computeCookingFactor(3, cru)).toBe(1);
  });
});

describe('computeCostPerPortion', () => {
  it.each([
    ['CT011', 100, 20, 5],
    ['CT012', 10, 3, 3.3333],
  ] as const)('%s - divide o custo total pelo rendimento', (_ct, custoTotal, porcoes, custoEsperado) => {
    expect(computeCostPerPortion(custoTotal, porcoes)).toBeCloseTo(custoEsperado, 4);
  });

  it.each([
    ['CT013', 0],
    ['CT014', -5],
  ] as const)('%s - retorna 0 quando o rendimento é zero ou negativo', (_ct, porcoes) => {
    expect(computeCostPerPortion(100, porcoes)).toBe(0);
  });
});

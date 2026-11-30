// Cobre: fichas-tecnicas-precificacao.feature

import { describe, it, expect } from 'vitest';
import { RealGrossMarginStrategy } from '../../../../src/domain/pricingStrategy';

const estrategia = new RealGrossMarginStrategy();

describe('RealGrossMarginStrategy.calculatePrice', () => {
  it.each([
    ['CT015', 10, 0, 10],
    ['CT016', 10, 30, 14.29],
    ['CT017', 10, 60, 25],
    ['CT018', 10, 99, 1000],
  ] as const)('%s - calcula o preço pela margem (custo / (1 - margem))', (_ct, custo, margem, precoEsperado) => {
    expect(estrategia.calculatePrice(custo, margem)).toBe(precoEsperado);
  });

  it.each([
    ['CT019', 100, 1000],
    ['CT020', -10, 10],
  ] as const)('%s - limita a margem entre 0% e 99%', (_ct, margem, precoEsperado) => {
    expect(estrategia.calculatePrice(10, margem)).toBe(precoEsperado);
  });

  it.each([
    ['CT021', 0],
    ['CT022', -5],
  ] as const)('%s - retorna 0 quando o custo é zero ou negativo', (_ct, custo) => {
    expect(estrategia.calculatePrice(custo, 30)).toBe(0);
  });
});

describe('RealGrossMarginStrategy.calculateMargin', () => {
  it.each([
    ['CT023', 10, 25, 60],
    ['CT024', 10, 10, 0],
    ['CT025', 10, 0, 0],
  ] as const)('%s - calcula a margem real a partir do preço praticado', (_ct, custo, preco, margemEsperada) => {
    expect(estrategia.calculateMargin(custo, preco)).toBe(margemEsperada);
  });
});

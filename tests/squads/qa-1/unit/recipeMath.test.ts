import { describe, it, expect } from 'vitest';
import {
  computeFC,
  computeCookingFactor,
  computeCostPerPortion,
} from '../../../../src/utils/recipeMath';

describe('computeFC', () => {
  it('divide o peso bruto pelo peso líquido', () => {
    expect(computeFC(1200, 1000)).toBeCloseTo(1.2);
  });

  it('retorna 1 quando não há perda', () => {
    expect(computeFC(500, 500)).toBe(1);
  });

  it('retorna 1 quando o peso líquido é zero', () => {
    expect(computeFC(1000, 0)).toBe(1);
  });

  it('retorna 1 quando o peso líquido é negativo', () => {
    expect(computeFC(1000, -10)).toBe(1);
  });
});

describe('computeCookingFactor', () => {
  it('calcula o fator quando o alimento ganha peso', () => {
    expect(computeCookingFactor(2500, 1000)).toBeCloseTo(2.5);
  });

  it('calcula o fator quando o alimento perde peso', () => {
    expect(computeCookingFactor(700, 1000)).toBeCloseTo(0.7);
  });

  it('retorna 1 quando o peso cru é zero', () => {
    expect(computeCookingFactor(500, 0)).toBe(1);
  });

  it('retorna 1 quando o peso cru é negativo', () => {
    expect(computeCookingFactor(500, -10)).toBe(1);
  });
});

describe('computeCostPerPortion', () => {
  it('divide o custo total pelo número de porções', () => {
    expect(computeCostPerPortion(100, 40)).toBeCloseTo(2.5);
  });

  it('trata resultado com dízima', () => {
    expect(computeCostPerPortion(10, 3)).toBeCloseTo(3.33, 2);
  });

  it('retorna 0 quando o custo é zero', () => {
    expect(computeCostPerPortion(0, 10)).toBe(0);
  });

  it('retorna 0 quando não há porções', () => {
    expect(computeCostPerPortion(100, 0)).toBe(0);
  });

  it('retorna 0 quando as porções são negativas', () => {
    expect(computeCostPerPortion(100, -5)).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import { RealGrossMarginStrategy } from '../../../../src/domain/pricingStrategy';

const estrategia = new RealGrossMarginStrategy();
describe('RealGrossMarginStrategy', () => {
  it('calcula o preço total da proposta com margem-alvo de 45%', () => {
    expect(estrategia.calculatePrice(2674, 45)).toBe(4861.82);
  });

  it('vende pelo custo quando a margem-alvo é zero', () => {
    expect(estrategia.calculatePrice(10, 0)).toBe(10);
  });

  it('calcula a margem do almoço da HOSP-02', () => {
    expect(estrategia.calculateMargin(7.35, 18.90)).toBe(61.11);
  });

  it('mostra prejuízo quando o custo supera a venda', () => {
    expect(estrategia.calculateMargin(120, 100)).toBe(-20);
  });
});

import { describe, expect, it } from 'vitest';
import {
  FixedContractPriceStrategy,
  MarkupMultiplierStrategy,
  PricingEngine,
  RealGrossMarginStrategy,
  defaultPricingEngine,
} from '../../../../../src/domain/pricingStrategy';

describe('pricingStrategy — RealGrossMarginStrategy', () => {
  const strategy = new RealGrossMarginStrategy();

  it('calcula o preço pela margem bruta real [custo / (1 - margem%)] e a margem obtida', () => {
    // Custo 10, margem alvo 60% -> 10 / (1 - 0.6) = 25
    expect(strategy.calculatePrice(10, 60)).toBe(25);
    expect(strategy.calculateMargin(10, 25)).toBe(60);
  });

  it('limita a margem alvo entre 0% e 99% e retorna 0 para custo <= 0', () => {
    expect(strategy.calculatePrice(0, 50)).toBe(0);
    expect(strategy.calculatePrice(-5, 50)).toBe(0);
    // Margem negativa é clamped para 0% -> custo / 1
    expect(strategy.calculatePrice(10, -10)).toBe(10);
    // Margem >= 100% é clamped para 99% -> 10 / 0.01 = 1000
    expect(strategy.calculatePrice(10, 120)).toBe(1000);
  });

  it('retorna 0 na margem quando custo ou preço de venda são <= 0', () => {
    expect(strategy.calculateMargin(0, 25)).toBe(0);
    expect(strategy.calculateMargin(10, 0)).toBe(0);
  });
});

describe('pricingStrategy — MarkupMultiplierStrategy', () => {
  const strategy = new MarkupMultiplierStrategy();

  it('aplica multiplicador respeitando piso mínimo de 1 e calcula margem', () => {
    expect(strategy.calculatePrice(10, 2.5)).toBe(25);
    expect(strategy.calculatePrice(10, 0.5)).toBe(10);
    expect(strategy.calculatePrice(0, 3)).toBe(0);
    expect(strategy.calculateMargin(10, 25)).toBe(60);
  });
});

describe('pricingStrategy — FixedContractPriceStrategy', () => {
  const strategy = new FixedContractPriceStrategy();

  it('trava o preço contratual não negativo e calcula margem residual', () => {
    expect(strategy.calculatePrice(12, 14.5)).toBe(14.5);
    expect(strategy.calculatePrice(12, -3)).toBe(0);
    // (14.5 - 10) / 14.5 * 100 = 31.0344... -> 31.03
    expect(strategy.calculateMargin(10, 14.5)).toBe(31.03);
    expect(strategy.calculateMargin(10, 0)).toBe(0);
  });
});

describe('pricingStrategy — PricingEngine e defaultPricingEngine', () => {
  it('usa RealGrossMarginStrategy por padrão e permite trocar de estratégia em tempo de execução', () => {
    expect(defaultPricingEngine.getStrategy().id).toBe('real-gross-margin');

    const engine = new PricingEngine();
    expect(engine.getStrategy()).toBeInstanceOf(RealGrossMarginStrategy);
    expect(engine.executePriceCalculation(10, 60)).toBe(25);

    engine.setStrategy(new MarkupMultiplierStrategy());
    expect(engine.executePriceCalculation(10, 2)).toBe(20);

    engine.setStrategy(new FixedContractPriceStrategy());
    expect(engine.executePriceCalculation(8, 15)).toBe(15);
    expect(engine.executeMarginCalculation(9, 15)).toBe(40);
  });
});
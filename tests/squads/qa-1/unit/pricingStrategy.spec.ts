
import { describe, it, expect } from 'vitest';

import {
  RealGrossMarginStrategy,
  MarkupMultiplierStrategy,
  FixedContractPriceStrategy,
  PricingEngine,
  defaultPricingEngine,
} from '../../../../src/domain/pricingStrategy';

describe('PricingStrategy', () => {
  describe('RealGrossMarginStrategy', () => {
    const strategy = new RealGrossMarginStrategy();

    it('deve calcular o preço com margem de 30%', () => {
      expect(strategy.calculatePrice(100, 30)).toBe(142.86);
    });

    it('deve retornar zero quando o custo for zero', () => {
      expect(strategy.calculatePrice(0, 30)).toBe(0);
    });

    it('deve calcular a margem real de lucro', () => {
      expect(strategy.calculateMargin(100, 150)).toBe(33.33);
    });

    it('deve limitar a margem máxima a 99%', () => {
      expect(strategy.calculatePrice(100, 100)).toBe(10000);
    });
  });

  describe('MarkupMultiplierStrategy', () => {
    const strategy = new MarkupMultiplierStrategy();

    it('deve aplicar o multiplicador sobre o custo', () => {
      expect(strategy.calculatePrice(100, 2.5)).toBe(250);
    });

    it('deve considerar multiplicador mínimo de 1', () => {
      expect(strategy.calculatePrice(100, 0.5)).toBe(100);
    });

    it('deve retornar zero quando o custo for negativo', () => {
      expect(strategy.calculatePrice(-100, 2)).toBe(0);
    });
  });

  describe('FixedContractPriceStrategy', () => {
    const strategy = new FixedContractPriceStrategy();

    it('deve retornar o preço fixado em contrato', () => {
      expect(strategy.calculatePrice(100, 89.9)).toBe(89.9);
    });

    it('não deve retornar preço fixo negativo', () => {
      expect(strategy.calculatePrice(100, -50)).toBe(0);
    });

    it('deve calcular a margem mesmo com custo negativo', () => {
      expect(strategy.calculateMargin(-100, 100)).toBe(200);
    });
  });

  describe('PricingEngine', () => {
    it('deve iniciar com a estratégia de margem real', () => {
      expect(defaultPricingEngine).toBeInstanceOf(PricingEngine);
      expect(defaultPricingEngine.getStrategy()).toBeInstanceOf(
        RealGrossMarginStrategy,
      );
    });

    it('deve permitir trocar a estratégia de precificação', () => {
      const engine = new PricingEngine();

      engine.setStrategy(new MarkupMultiplierStrategy());

      expect(engine.getStrategy()).toBeInstanceOf(MarkupMultiplierStrategy);
      expect(engine.executePriceCalculation(100, 2)).toBe(200);
    });

    it('deve executar o cálculo de margem pela estratégia atual', () => {
      const engine = new PricingEngine(new RealGrossMarginStrategy());

      expect(engine.executeMarginCalculation(100, 150)).toBe(33.33);
    });
  });
});

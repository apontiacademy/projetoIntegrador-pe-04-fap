import { describe, it, expect } from 'vitest';
import { computeFC, computeCookingFactor } from '../../../../src/utils/recipeMath';
import { getMarginColor, getCmvColor } from '../../../../src/utils/menuMath';
import {
  consumeStockPVPS,
  isExpiringSoon,
  calculateProteinYield,
  computePendingQuantity,
  calculateGastronormWeight,
} from '../../../../src/domain/stockRules';
import { RealGrossMarginStrategy } from '../../../../src/domain/pricingStrategy';
import { isTemperatureCompliant } from '../../../../src/components/kiosk/kioskUtils';

describe('Sprint 4 — Regressao Unitaria (Vitest): Regras Puras GastroCore ERP v0.4.0', () => {
  it('calcula Fator de Correcao (FC) e Fator de Coccao (FCoc) com precisao', () => {
    expect(computeFC(10, 8)).toBeCloseTo(1.25, 2);
    expect(computeCookingFactor(8, 6.8)).toBeCloseTo(0.85, 2);
  });

  it('classifica semaforo de Margem (>55% verde, 30-55% ambar, <30% vermelho) e CMV', () => {
    expect(getMarginColor(60)).toMatch(/emerald|green/i);
    expect(getMarginColor(42)).toMatch(/amber|yellow/i);
    expect(getMarginColor(22)).toMatch(/rose|red/i);

    expect(getCmvColor(30)).toMatch(/emerald|green/i);
    expect(getCmvColor(34)).toMatch(/amber|yellow/i);
    expect(getCmvColor(40)).toMatch(/rose|red/i);
  });

  it('consome estoque por ordem PVPS (menor validade primeiro) e identifica vencimento <= 7 dias', () => {
    const today = new Date();
    const inThreeDays = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const inThirtyDays = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    expect(isExpiringSoon(inThreeDays, 7)).toBe(true);
    expect(isExpiringSoon(inThirtyDays, 7)).toBe(false);

    const result = consumeStockPVPS(
      [
        { id: 'lot-novo', lotNumber: 'L-02', quantity: 20, expirationDate: inThirtyDays },
        { id: 'lot-antigo', lotNumber: 'L-01', quantity: 10, expirationDate: inThreeDays },
      ],
      12,
    );

    expect(result.updatedBatches[0].id).toBe('lot-antigo');
    expect(result.updatedBatches[0].quantity).toBe(0);
    expect(result.updatedBatches[1].quantity).toBe(18);
  });

  it('calcula rendimento de proteinas (Acougue), pendencia D-1 e peso em Cubas GN', () => {
    const yieldStats = calculateProteinYield(40, 3.5, 1.5, 18);
    expect(yieldStats.netWeightKg).toBe(35);
    expect(yieldStats.lossPercent).toBeCloseTo(12.5, 1);
    expect(yieldStats.actualCorrectionFactor).toBeCloseTo(1.14, 2);

    expect(computePendingQuantity(50, 35)).toBe(15);
    expect(computePendingQuantity(30, 40)).toBe(0);
    expect(calculateGastronormWeight(3, 3.0)).toBe(9.0);
  });

  it('aplica estrategia RealGrossMarginStrategy e valida termometria RDC 216 (quente vs frio)', () => {
    const strategy = new RealGrossMarginStrategy();
    expect(strategy.calculatePrice(10, 50)).toBeCloseTo(20, 2);

    expect(isTemperatureCompliant(4.0, 'frio')).toBe(true);
    expect(isTemperatureCompliant(8.0, 'frio')).toBe(false);
    expect(isTemperatureCompliant(66.0, 'quente')).toBe(true);
    expect(isTemperatureCompliant(59.9, 'quente')).toBe(false);
  });
});

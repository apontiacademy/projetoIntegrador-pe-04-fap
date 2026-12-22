import { describe, it, expect } from 'vitest';
import { computeFC, computeCookingFactor } from '../../../../src/utils/recipeMath';
import { getMarginColor, getCmvColor } from '../../../../src/utils/menuMath';
import {
  consumeStockPVPS,
  isExpiringSoon,
  calculateExpirationDiffDays,
  calculateProteinYield,
  computePendingQuantity,
  calculateGastronormWeight,
} from '../../../../src/domain/stockRules';
import { RealGrossMarginStrategy } from '../../../../src/domain/pricingStrategy';
import { isTemperatureCompliant } from '../../../../src/components/kiosk/kioskUtils';

describe('Sprint 4 — Regressao Unitaria (Vitest): Regras Puras GastroCore ERP v0.4.0', () => {
  it('calcula Fator de Correcao (FC) e Fator de Coccao (FCoc) com precisao', () => {
    expect(computeFC(10, 8)).toBeCloseTo(1.25, 2);
    expect(computeCookingFactor(6.8, 8)).toBeCloseTo(0.85, 2);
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
    const now = new Date();
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const inThirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    // Assinatura real em src/domain/stockRules.ts: isExpiringSoon(diffDays: number, alertThresholdDays = 7)
    expect(isExpiringSoon(calculateExpirationDiffDays(inThreeDays, now), 7)).toBe(true);
    expect(isExpiringSoon(calculateExpirationDiffDays(inThirtyDays, now), 7)).toBe(false);

    const result = consumeStockPVPS(
      [
        {
          id: 'lot-novo',
          ingredientId: 'ingredient-1',
          lotNumber: 'L-02',
          brand: 'Marca A',
          quantity: 20,
          initialQuantity: 20,
          unitCost: 10,
          expirationDate: inThirtyDays,
          receivedDate: '2026-12-05',
          supplier: 'Fornecedor QA',
        },
        {
          id: 'lot-antigo',
          ingredientId: 'ingredient-1',
          lotNumber: 'L-01',
          brand: 'Marca B',
          quantity: 10,
          initialQuantity: 10,
          unitCost: 10,
          expirationDate: inThreeDays,
          receivedDate: '2026-12-01',
          supplier: 'Fornecedor QA',
        },
      ],
      12,
    );

    expect(result.updatedBatches.length).toBeGreaterThan(0);
    // Propriedade real em ConsumptionResult (src/domain/stockRules.ts): totalConsumed
    expect(result.totalConsumed).toBe(12);
    const oldBatchAfter = result.updatedBatches.find((b) => b.id === 'lot-antigo');
    expect(oldBatchAfter?.quantity).toBe(0);
  });

  it('calcula rendimento de proteinas (Acougue), pendencia D-1 e peso em Cubas GN', () => {
    const yieldStats = calculateProteinYield({
      grossWeightKg: 40,
      thawedWeightKg: 40,
      trimLossKg: 3.5,
      rejectLossKg: 1.5,
      maxAllowedLossPercent: 18,
    });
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

    // Assinatura real em src/components/kiosk/kioskUtils.ts:
    // isTemperatureCompliant(equipmentName: string, temperature: number, explicitType?: 'quente' | 'frio') -> { compliant: boolean, ... }
    expect(isTemperatureCompliant('Câmara Fria 02', 4.0, 'frio').compliant).toBe(true);
    expect(isTemperatureCompliant('Câmara Fria 02', 8.0, 'frio').compliant).toBe(false);
    expect(isTemperatureCompliant('Hot Box', 66.0, 'quente').compliant).toBe(true);
    expect(isTemperatureCompliant('Hot Box', 59.9, 'quente').compliant).toBe(false);
  });
});

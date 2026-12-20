


import { describe, it, expect } from 'vitest';
import type { StockBatch } from '../../../../src/types';

const makeBatch = (id: string, expirationDate: string, quantity: number): StockBatch => ({
  id,
  ingredientId: 'ing-1',
  lotNumber: id,
  brand: 'Fornecedor Lab',
  quantity,
  initialQuantity: quantity,
  unitCost: 10,
  expirationDate,
  receivedDate: '2026-12-01',
  supplier: 'Distribuidora Lab',
});
import {
  calculateProteinYield,
  consumeStockPVPS,
  calculateExpirationDiffDays,
  isExpiringSoon,
  isExpired,
} from '../../../../src/domain/stockRules';

describe('Regras de Estoque e PVPS', () => {
  it('deve consumir primeiro o lote com vencimento mais próximo', () => {
    const lotes: StockBatch[] = [
      makeBatch('L-3', '2027-01-30', 20),
      makeBatch('L-1', '2026-12-20', 10),
      makeBatch('L-2', '2027-01-10', 15),
    ];

    const resultado = consumeStockPVPS(lotes, 12);

    expect(resultado.consumedBatches).toHaveLength(2);
    expect(resultado.consumedBatches[0].batchId).toBe('L-1');
    expect(resultado.consumedBatches[0].quantityConsumed).toBe(10);
    expect(resultado.consumedBatches[1].batchId).toBe('L-2');
    expect(resultado.consumedBatches[1].quantityConsumed).toBe(2);
    expect(resultado.totalConsumed).toBe(12);
    expect(resultado.remainingShortage).toBe(0);
  });

  it('deve identificar lote próximo do vencimento em até sete dias', () => {
    const diasParaVencer = calculateExpirationDiffDays(
      '2026-12-20',
      new Date('2026-12-15T12:00:00')
    );

    expect(diasParaVencer).toBe(5);
    expect(isExpiringSoon(diasParaVencer, 7)).toBe(true);
  });

  it('deve identificar lote vencido', () => {
    const diasParaVencer = calculateExpirationDiffDays(
      '2026-12-10',
      new Date('2026-12-15T12:00:00')
    );

    expect(diasParaVencer).toBeLessThan(0);
    expect(isExpired(diasParaVencer)).toBe(true);
  });

  it('não deve consumir mais estoque do que existe sem registrar a falta', () => {
    const lotes: StockBatch[] = [
      makeBatch('L-1', '2026-12-20', 5),
      makeBatch('L-2', '2026-12-25', 3),
    ];

    const resultado = consumeStockPVPS(lotes, 12);

    expect(resultado.totalConsumed).toBe(8);
    expect(resultado.remainingShortage).toBe(4);
  });
});

describe('Beneficiamento de Proteínas', () => {
  it('deve calcular peso líquido e fator de correção real', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 40,
      trimLossKg: 3.5,
      rejectLossKg: 1.5,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(35);
    expect(resultado.totalLossKg).toBe(5);
    expect(resultado.lossPercent).toBe(12.5);
    expect(resultado.actualCorrectionFactor).toBe(1.14);
    expect(resultado.status).toBe('dentro_da_meta');
  });

  it('deve indicar perda acima do limite permitido', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 40,
      trimLossKg: 8,
      rejectLossKg: 2,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(30);
    expect(resultado.lossPercent).toBe(25);
    expect(resultado.status).toBe('acima_do_limite');
  });

  it('deve calcular o fator de correção sem peso líquido negativo', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 8,
      rejectLossKg: 5,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(0);
    expect(resultado.actualCorrectionFactor).toBe(1);
  });
});

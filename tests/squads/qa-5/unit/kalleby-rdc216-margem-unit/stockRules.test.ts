import { describe, expect, it } from 'vitest';
import type { StockBatch } from '../../../../../src/types';
import {
  calculateExpirationDiffDays,
  calculateGastronormWeight,
  calculateProteinYield,
  calculateWeightedAverageCost,
  computePendingQuantity,
  consumeStockPVPS,
  determineStockStatus,
  isExpired,
} from '../../../../../src/domain/stockRules';

describe('stockRules — calculateGastronormWeight (Modo Cubas GN)', () => {
  it('calcula o peso total por quantidade de cubas e peso médio por cuba', () => {
    expect(calculateGastronormWeight(2, 3)).toBe(6);
    expect(calculateGastronormWeight(1.5, 2.5)).toBe(3.75);
  });

  it('retorna 0 para contagem ou peso negativos ou zerados', () => {
    expect(calculateGastronormWeight(0, 3)).toBe(0);
    expect(calculateGastronormWeight(2, 0)).toBe(0);
    expect(calculateGastronormWeight(-3, 4)).toBe(0);
  });
});

describe('stockRules — PVPS, custo médio e validade', () => {
  const batches: StockBatch[] = [
    {
      id: 'b-late',
      ingredientId: 'ing-1',
      lotNumber: 'L-02',
      brand: 'Marca B',
      quantity: 10,
      initialQuantity: 10,
      unitCost: 22,
      expirationDate: '2026-12-20',
      receivedDate: '2026-11-10',
      supplier: 'Fornecedor B',
      status: 'normal',
    },
    {
      id: 'b-early',
      ingredientId: 'ing-1',
      lotNumber: 'L-01',
      brand: 'Marca A',
      quantity: 6,
      initialQuantity: 6,
      unitCost: 18,
      expirationDate: '2026-12-05',
      receivedDate: '2026-11-01',
      supplier: 'Fornecedor A',
      status: 'normal',
    },
  ];

  it('consome primeiro o lote com validade mais próxima sem mutar o array original', () => {
    const result = consumeStockPVPS(batches, 8);

    expect(result.totalConsumed).toBe(8);
    expect(result.remainingShortage).toBe(0);
    expect(result.consumedBatches).toEqual([
      expect.objectContaining({ lotNumber: 'L-01', quantityConsumed: 6 }),
      expect.objectContaining({ lotNumber: 'L-02', quantityConsumed: 2 }),
    ]);
    expect(batches[0].quantity).toBe(10);
    expect(batches[1].quantity).toBe(6);
  });

  it('calcula o custo médio ponderado dos lotes ativos', () => {
    expect(calculateWeightedAverageCost(batches)).toBe(20.5);
  });

  it('identifica lote vencido e prioridade de status no estoque', () => {
    const diff = calculateExpirationDiffDays('2026-11-20', new Date('2026-11-30T12:00:00Z'));
    expect(diff).toBeLessThan(0);
    expect(isExpired(diff)).toBe(true);
    expect(determineStockStatus(true, true, true)).toBe('vencido');
  });
});

describe('stockRules — rendimento de proteína e pendência', () => {
  it('calcula perda, fator de correção real e status frente ao limite', () => {
    const yieldRes = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 0.5,
      category: 'aves',
    });

    expect(yieldRes.netWeightKg).toBe(8.5);
    expect(yieldRes.totalLossKg).toBe(1.5);
    expect(yieldRes.lossPercent).toBe(15);
    expect(yieldRes.status).toBe('dentro_da_meta');
  });

  it('calcula quantidade pendente limitada a zero', () => {
    expect(computePendingQuantity(50, 30)).toBe(20);
    expect(computePendingQuantity(20, 35)).toBe(0);
  });
});
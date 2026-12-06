import { describe, expect, it } from 'vitest';
import { calculateWeightedAverageCost, consumeStockPVPS } from '../../../../../src/domain/stockRules';
import type { StockBatch } from '../../../../../src/types';

const loteSemSaldo: StockBatch = {
  id: 'lote-1',
  ingredientId: 'arroz',
  lotNumber: 'L001',
  brand: 'Marca A',
  quantity: 0,
  initialQuantity: 10,
  unitCost: 8,
  expirationDate: '2026-12-10',
  receivedDate: '2026-12-01',
  supplier: 'Fornecedor A',
};

describe('Consumo e estoque', () => {
  it('mantém o custo de referência quando nenhum lote tem saldo positivo', () => {
    // Sem saldo para ponderar, a função usa o custo de referência do insumo.
    expect(calculateWeightedAverageCost([loteSemSaldo], 12.5)).toBe(12.5);
  });

  it('ignora lote com saldo negativo mesmo que expire antes do lote disponível', () => {
    const loteComSaldoNegativo = { ...loteSemSaldo, quantity: -2 };
    const loteDisponivel = {
      ...loteSemSaldo,
      id: 'lote-2',
      lotNumber: 'L002',
      quantity: 5,
      expirationDate: '2026-12-20',
    };

    const resultado = consumeStockPVPS([loteDisponivel, loteComSaldoNegativo], 3);

    // O lote mais próximo do vencimento fica sem baixa porque o saldo é inválido.
    expect(resultado.consumedBatches.map(({ batchId, quantityConsumed }) => ({ batchId, quantityConsumed })))
      .toEqual([{ batchId: 'lote-2', quantityConsumed: 3 }]);
    // O lote disponível fica com 2 unidades e o saldo inválido permanece intacto.
    expect(resultado.updatedBatches.map(({ quantity }) => quantity)).toEqual([-2, 2]);
    // As 3 unidades solicitadas foram atendidas pelo lote disponível.
    expect(resultado.remainingShortage).toBe(0);
  });
});

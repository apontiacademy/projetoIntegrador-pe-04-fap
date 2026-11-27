import { describe, it, expect } from 'vitest';
import { consumeStockPVPS } from '../../../../../src/domain/stockRules';
import type { StockBatch } from '../../../../../src/types';

/**
 * Fábrica de lotes: monta um StockBatch completo com valores padrão
 * e deixa cada teste declarar só o que importa para o cenário.
 */
function criarLote(
  dados: Partial<StockBatch> & Pick<StockBatch, 'id' | 'quantity' | 'expirationDate'>
): StockBatch {
  return {
    ingredientId: 'ing-frango',
    lotNumber: `LOTE-${dados.id}`,
    brand: 'Marca Teste',
    initialQuantity: dados.quantity,
    unitCost: 10,
    receivedDate: '2026-11-01',
    supplier: 'Fornecedor Teste',
    status: 'normal',
    ...dados,
  };
}

/**
 * consumeStockPVPS devolve os lotes ORDENADOS POR VALIDADE,
 * então a posição no array não é confiável: sempre buscar pelo id.
 */
function buscarLote(lotes: StockBatch[], id: string): StockBatch {
  const lote = lotes.find((l) => l.id === id);
  if (!lote) throw new Error(`Lote ${id} não encontrado no resultado`);
  return lote;
}

describe('consumeStockPVPS - Baixa de estoque por PVPS', () => {
  it('CT01 - consome só o lote que vence primeiro quando o saldo dele é suficiente', () => {
    // Dado: L2 vence antes de L1, mas foi cadastrado depois
    const lotes = [
      criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
      criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
    ];

    // Quando: dou baixa de 3 unidades
    const resultado = consumeStockPVPS(lotes, 3);

    // Então: só L2 é baixado; L1 fica intacto
    expect(buscarLote(resultado.updatedBatches, 'L2').quantity).toBe(2);
    expect(buscarLote(resultado.updatedBatches, 'L1').quantity).toBe(10);
    expect(resultado.consumedBatches).toHaveLength(1);
    expect(resultado.consumedBatches[0].batchId).toBe('L2');
    expect(resultado.totalConsumed).toBe(3);
    expect(resultado.remainingShortage).toBe(0);
  });

  it('CT02 - esgota o lote que vence primeiro e continua no próximo', () => {
    // Dado: L2 (5 un) vence antes de L1 (10 un)
    const lotes = [
      criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
      criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
    ];

    // Quando: dou baixa de 8 unidades (5 do L2 + 3 do L1)
    const resultado = consumeStockPVPS(lotes, 8);

    // Então: L2 esgota e o restante sai do L1
    const l2 = buscarLote(resultado.updatedBatches, 'L2');
    expect(l2.quantity).toBe(0);
    expect(l2.status).toBe('esgotado');

    const l1 = buscarLote(resultado.updatedBatches, 'L1');
    expect(l1.quantity).toBe(7);
    expect(l1.status).toBe('normal');

    expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L2', 'L1']);
    expect(resultado.consumedBatches.map((c) => c.quantityConsumed)).toEqual([5, 3]);
    expect(resultado.totalConsumed).toBe(8);
    expect(resultado.remainingShortage).toBe(0);
  });

  
  it('CT03 - zera todos os lotes quando o consumo é igual ao saldo total', () => {
    // Dado: saldo total de 15 (L2 = 5, L1 = 10)
    const lotes = [
      criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
      criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
    ];

    // Quando: dou baixa de exatamente 15 (limite: nem sobra, nem falta)
    const resultado = consumeStockPVPS(lotes, 15);

    // Então: todos os lotes ficam zerados e esgotados, sem faltante
    expect(resultado.updatedBatches.map((l) => l.quantity)).toEqual([0, 0]);
    expect(resultado.updatedBatches.map((l) => l.status)).toEqual(['esgotado', 'esgotado']);
    expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L2', 'L1']);
    expect(resultado.totalConsumed).toBe(15);
    expect(resultado.remainingShortage).toBe(0);
  });
  
});

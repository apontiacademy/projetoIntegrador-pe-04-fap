import { describe, it, expect } from 'vitest';
import {
  consumeStockPVPS,
  isExpiringSoon,
  determineStockStatus,
  calculateProteinYield,
  computePendingQuantity,
  calculateGastronormWeight,
} from '../../../../src/domain/stockRules';

// dados mínimos pra testes de consumo por PVPS
const batches = [
  {
    id: 'lote-2',
    lotNumber: 'L002',
    brand: 'Marca B',
    quantity: 10,
    unitCost: 5,
    expirationDate: '2026-12-20',
    status: 'ativo',
  },
  {
    id: 'lote-1',
    lotNumber: 'L001',
    brand: 'Marca A',
    quantity: 5,
    unitCost: 4,
    expirationDate: '2026-12-10',
    status: 'ativo',
  },
] as any;

// testes unitarios da funcao consumeStockPVPS

describe('consumeStockPVPS', () => {
  it('consome primeiro o lote com vencimento mais próximo', () => {
    const result = consumeStockPVPS(batches, 3);

    expect(result.consumedBatches[0].batchId).toBe('lote-1');
    expect(result.consumedBatches[0].quantityConsumed).toBe(3);
  });

  it('atualiza a quantidade do lote parcialmente consumido', () => {
    const result = consumeStockPVPS(batches, 3);
    const updatedBatch = result.updatedBatches.find(
      (batch: any) => batch.id === 'lote-1',
    );

    expect(updatedBatch).toBeDefined();
    expect(updatedBatch?.quantity).toBe(2);
    expect(updatedBatch?.status).toBe('ativo');
  });

  it('consome mais de um lote quando o primeiro não é suficiente', () => {
    const result = consumeStockPVPS(batches, 8);

    expect(result.consumedBatches).toHaveLength(2);
    expect(result.totalConsumed).toBe(8);
    expect(result.remainingShortage).toBe(0);
  });

  it('marca como esgotado o lote cuja quantidade chega a zero', () => {
    const result = consumeStockPVPS(batches, 5);
    const updatedBatch = result.updatedBatches.find(
      (batch: any) => batch.id === 'lote-1',
    );

    expect(updatedBatch).toBeDefined();
    expect(updatedBatch?.quantity).toBe(0);
    expect(updatedBatch?.status).toBe('esgotado');
  });

  it('informa a quantidade não atendida quando falta estoque', () => {
    const result = consumeStockPVPS(batches, 20);

    expect(result.totalConsumed).toBe(15);
    expect(result.remainingShortage).toBe(5);
  });

  it('não altera a lista original de lotes', () => {
    const originalBatches = structuredClone(batches);

    consumeStockPVPS(batches, 5);

    expect(batches).toEqual(originalBatches);
  });

  it('não consome lotes com quantidade zero ou negativa', () => {
    const inactiveBatches = [
      { ...batches[0], quantity: 0 },
      { ...batches[1], quantity: -2 },
    ];
    const result = consumeStockPVPS(inactiveBatches as any, 5);

    expect(result.totalConsumed).toBe(0);
    expect(result.remainingShortage).toBe(5);
    expect(result.consumedBatches).toHaveLength(0);
  });
});

// testes unitarios da funcao isExpiringSoon

describe('isExpiringSoon', () => {
  it('retorna true quando faltam exatamente 7 dias (limite padrão)', () => {
    expect(isExpiringSoon(7)).toBe(true);
  });

  it('retorna true quando falta um dia para vencer', () => {
    expect(isExpiringSoon(1)).toBe(true);
  });

  it('retorna true quando vence hoje', () => {
    expect(isExpiringSoon(0)).toBe(true);
  });

  it('retorna false quando faltam mais dias que o limite padrão', () => {
    expect(isExpiringSoon(8)).toBe(false);
  });

  it('retorna false para produtos vencidos', () => {
    expect(isExpiringSoon(-1)).toBe(false);
  });

  it('respeita um limite de alerta personalizado', () => {
    expect(isExpiringSoon(10, 15)).toBe(true);
    expect(isExpiringSoon(16, 15)).toBe(false);
  });
});

// testes unitarios da funcao determineStockStatus

describe('determineStockStatus', () => {
  it('retorna vencido quando o produto está vencido', () => {
    expect(determineStockStatus(false, false, true)).toBe('vencido');
  });

  it('prioriza vencido quando todas as condições de alerta são verdadeiras', () => {
    expect(determineStockStatus(true, true, true)).toBe('vencido');
  });

  it('retorna baixo quando o estoque está abaixo do mínimo', () => {
    expect(determineStockStatus(true, false)).toBe('baixo');
  });

  it('prioriza baixo em relação a vencendo', () => {
    expect(determineStockStatus(true, true)).toBe('baixo');
  });

  it('retorna vencendo quando o produto está próximo do vencimento', () => {
    expect(determineStockStatus(false, true)).toBe('vencendo');
  });

  it('retorna normal quando não há condições de alerta', () => {
    expect(determineStockStatus(false, false)).toBe('normal');
  });

  it('considera hasExpired como false quando o terceiro argumento é omitido', () => {
    expect(determineStockStatus(false, false)).toBe('normal');
  });
});

// testes unitarios da funcao calculateProteinYield

describe('calculateProteinYield', () => {
  it('calcula peso líquido, perda total, percentual e fator de correção', () => {
    const result = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 1,
    });

    expect(result.netWeightKg).toBe(8);
    expect(result.totalLossKg).toBe(2);
    expect(result.lossPercent).toBe(20);
    expect(result.actualCorrectionFactor).toBe(1.25);
  });

  it('utiliza o peso após descongelamento como base do peso líquido', () => {
    const result = calculateProteinYield({
      grossWeightKg: 10,
      thawedWeightKg: 9,
      trimLossKg: 1,
      rejectLossKg: 0.5,
    });

    expect(result.netWeightKg).toBe(7.5);
    expect(result.totalLossKg).toBe(2.5);
  });

  it('usa o limite padrão de perda definido para a categoria', () => {
    const result = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 0,
      category: 'bovino',
    });

    expect(result.maxAllowedLossPercent).toBe(18);
  });

  it('prioriza o limite de perda personalizado sobre o limite da categoria', () => {
    const result = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 0,
      category: 'bovino',
      maxAllowedLossPercent: 5,
    });

    expect(result.maxAllowedLossPercent).toBe(5);
  });

  it('classifica a perda como dentro da meta quando é igual ao limite', () => {
    const result = calculateProteinYield({
      grossWeightKg: 100,
      trimLossKg: 15,
      rejectLossKg: 0,
      maxAllowedLossPercent: 15,
    });

    expect(result.lossPercent).toBe(15);
    expect(result.status).toBe('dentro_da_meta');
  });

  it('classifica a perda como acima do limite quando ultrapassa a meta', () => {
    const result = calculateProteinYield({
      grossWeightKg: 100,
      trimLossKg: 16,
      rejectLossKg: 0,
      maxAllowedLossPercent: 15,
    });

    expect(result.status).toBe('acima_do_limite');
  });

  it('não permite peso líquido negativo quando as perdas superam o peso disponível', () => {
    const result = calculateProteinYield({
      grossWeightKg: 5,
      trimLossKg: 4,
      rejectLossKg: 3,
    });

    expect(result.netWeightKg).toBe(0);
    expect(result.actualCorrectionFactor).toBe(1);
  });

  it('retorna percentual de perda zero quando o peso bruto é zero', () => {
    const result = calculateProteinYield({
      grossWeightKg: 0,
      trimLossKg: 0,
      rejectLossKg: 0,
    });

    expect(result.lossPercent).toBe(0);
  });
});

// testes unitarios da funcao computePendingQuantity

describe('computePendingQuantity', () => {
  it('calcula a quantidade que ainda falta entregar', () => {
    expect(computePendingQuantity(100, 60)).toBe(40);
  });

  it('retorna zero quando toda a quantidade foi entregue', () => {
    expect(computePendingQuantity(100, 100)).toBe(0);
  });

  it('retorna zero quando a quantidade entregue supera a solicitada', () => {
    expect(computePendingQuantity(100, 120)).toBe(0);
  });

  it('considera zero para quantidade solicitada negativa', () => {
    expect(computePendingQuantity(-10, 5)).toBe(0);
  });

  it('considera zero para quantidade entregue negativa', () => {
    expect(computePendingQuantity(10, -5)).toBe(10);
  });

  it('arredonda a quantidade pendente para três casas decimais', () => {
    expect(computePendingQuantity(10.5555, 2.2222)).toBe(8.333);
  });
});

// testes unitarios da funcao calculateGastronormWeight
describe('calculateGastronormWeight', () => {
  it('calcula o peso total das cubas', () => {
    expect(calculateGastronormWeight(4, 2.5)).toBe(10);
  });

  it('retorna zero quando a quantidade de cubas é zero', () => {
    expect(calculateGastronormWeight(0, 2.5)).toBe(0);
  });

  it('retorna zero quando o peso por cuba é zero', () => {
    expect(calculateGastronormWeight(4, 0)).toBe(0);
  });

  it('considera zero quando a quantidade de cubas é negativa', () => {
    expect(calculateGastronormWeight(-2, 2.5)).toBe(0);
  });

  it('considera zero quando o peso por cuba é negativo', () => {
    expect(calculateGastronormWeight(4, -2.5)).toBe(0);
  });

  it('arredonda o peso total para duas casas decimais', () => {
    expect(calculateGastronormWeight(3, 1.555)).toBe(4.67);
  });
});


// pra rodar npx vitest run tests/squads/qa-1/unit/stockRules.test.ts
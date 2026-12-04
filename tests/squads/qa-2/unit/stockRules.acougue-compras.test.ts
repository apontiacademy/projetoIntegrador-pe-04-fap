// Cobre: acougue-compras-nfe.feature

import { describe, it, expect } from 'vitest';
import { calculateProteinYield, computePendingQuantity } from '../../../../src/domain/stockRules';

describe('calculateProteinYield', () => {
  it('CT300 - calcula peso limpo, perda e FC real a partir do peso bruto', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 0.5,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(8.5);
    expect(resultado.totalLossKg).toBe(1.5);
    expect(resultado.lossPercent).toBe(15);
    expect(resultado.actualCorrectionFactor).toBe(1.18);
    expect(resultado.status).toBe('dentro_da_meta');
  });

  it('CT301 - inclui a quebra do descongelamento na perda total', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      thawedWeightKg: 9,
      trimLossKg: 0.5,
      rejectLossKg: 0,
    });

    expect(resultado.netWeightKg).toBe(8.5);
    expect(resultado.totalLossKg).toBe(1.5);
    expect(resultado.lossPercent).toBe(15);
  });

  it.each([
    ['CT302', 'bovino', 18],
    ['CT303', 'aves', 15],
    ['CT304', 'peixe', 20],
    ['CT305', 'embutidos', 8],
  ] as const)('%s - usa o limite de perda padrão da proteína %s', (_ct, categoria, limiteEsperado) => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 0,
      category: categoria,
    });

    expect(resultado.maxAllowedLossPercent).toBe(limiteEsperado);
  });

  it.each([
    ['CT306', 1.5, 'dentro_da_meta'],
    ['CT307', 1.6, 'acima_do_limite'],
  ] as const)('%s - aves com limite de 15%%: apara de %s kg em 10 kg fica %s', (_ct, apara, statusEsperado) => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: apara,
      rejectLossKg: 0,
      category: 'aves',
    });

    expect(resultado.status).toBe(statusEsperado);
  });

  it('CT308 - limite informado manualmente tem prioridade sobre o da categoria', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 1,
      rejectLossKg: 0,
      category: 'bovino',
      maxAllowedLossPercent: 5,
    });

    expect(resultado.maxAllowedLossPercent).toBe(5);
    expect(resultado.status).toBe('acima_do_limite');
  });

  it('CT309 - sem categoria nem limite, usa 15% como padrão', () => {
    const resultado = calculateProteinYield({ grossWeightKg: 10, trimLossKg: 1, rejectLossKg: 0 });

    expect(resultado.maxAllowedLossPercent).toBe(15);
  });

  it('CT310 - peso bruto zero não gera divisão por zero', () => {
    const resultado = calculateProteinYield({ grossWeightKg: 0, trimLossKg: 1, rejectLossKg: 0 });

    expect(resultado.netWeightKg).toBe(0);
    expect(resultado.lossPercent).toBe(0);
    expect(resultado.actualCorrectionFactor).toBe(1);
  });

  it('CT311 - perdas negativas são tratadas como zero', () => {
    const resultado = calculateProteinYield({ grossWeightKg: 10, trimLossKg: -2, rejectLossKg: -1 });

    expect(resultado.netWeightKg).toBe(10);
    expect(resultado.totalLossKg).toBe(0);
  });
});

describe('computePendingQuantity', () => {
  it.each([
    ['CT312', 10, 4, 6],
    ['CT313', 10, 10, 0],
    ['CT314', 10, 12, 0],
    ['CT315', 2.5, 1.2, 1.3],
    ['CT316', 10, 0, 10],
  ] as const)('%s - pedido %s e entregue %s deixa pendente %s', (_ct, pedido, entregue, pendenteEsperado) => {
    expect(computePendingQuantity(pedido, entregue)).toBe(pendenteEsperado);
  });

  it.each([
    ['CT317', -5, 0, 0],
    ['CT318', 10, -3, 10],
  ] as const)('%s - valores negativos são tratados como zero', (_ct, pedido, entregue, pendenteEsperado) => {
    expect(computePendingQuantity(pedido, entregue)).toBe(pendenteEsperado);
  });
});

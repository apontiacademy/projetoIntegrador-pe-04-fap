import { describe, expect, it } from 'vitest';

import { calculateProteinYield } from '../../../../src/domain/stockRules';

describe('Rendimento e perdas de proteínas', () => {
  it('deve calcular a perda de peso da carne após a limpeza', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 2,
      rejectLossKg: 0,
    });

    expect(resultado.netWeightKg).toBe(8);
    expect(resultado.totalLossKg).toBe(2);
    expect(resultado.lossPercent).toBe(20);
    expect(resultado.actualCorrectionFactor).toBe(1.25);
  });

  it('deve considerar o peso após descongelamento no cálculo do rendimento', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      thawedWeightKg: 9,
      trimLossKg: 1,
      rejectLossKg: 0,
    });

    expect(resultado.netWeightKg).toBe(8);
    expect(resultado.totalLossKg).toBe(2);
    expect(resultado.lossPercent).toBe(20);
    expect(resultado.actualCorrectionFactor).toBe(1.25);
  });

  it('deve retornar fator de correção 1 quando não houver peso líquido', () => {
    const resultado = calculateProteinYield({
  grossWeightKg: 10,
  trimLossKg: 10,
  rejectLossKg: 0,
});

    expect(resultado.netWeightKg).toBe(0);
    expect(resultado.actualCorrectionFactor).toBe(1);
  });
});
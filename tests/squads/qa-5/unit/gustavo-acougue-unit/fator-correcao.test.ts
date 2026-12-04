
import { describe, it, expect } from 'vitest';
import { calculateProteinYield } from '../../../../../src/domain/stockRules';

describe('Fator de Correção - Açougue', () => {
  it('deve calcular corretamente o rendimento do peito de frango', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 22,
      trimLossKg: 3,
      rejectLossKg: 0,
      category: 'aves',
    });

    expect(resultado.netWeightKg).toBe(19);
    expect(resultado.totalLossKg).toBe(3);
    expect(resultado.lossPercent).toBe(13.64);
    expect(resultado.actualCorrectionFactor).toBe(1.16);
    expect(resultado.status).toBe('dentro_da_meta');
  });

  it('deve identificar perda acima do limite na alcatra bovina', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 17.5,
      trimLossKg: 3.5,
      rejectLossKg: 0,
      category: 'bovino',
    });

    expect(resultado.netWeightKg).toBe(14);
    expect(resultado.totalLossKg).toBe(3.5);
    expect(resultado.lossPercent).toBe(20);
    expect(resultado.actualCorrectionFactor).toBe(1.25);
    expect(resultado.status).toBe('acima_do_limite');
  });

  it('deve retornar fator de correção 1 quando não houver perdas', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 0,
      rejectLossKg: 0,
    });

    expect(resultado.netWeightKg).toBe(10);
    expect(resultado.totalLossKg).toBe(0);
    expect(resultado.actualCorrectionFactor).toBe(1);
    expect(resultado.status).toBe('dentro_da_meta');
  });

  it('deve considerar as perdas por aparas e rejeitos', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 20,
      trimLossKg: 2,
      rejectLossKg: 1,
    });

    expect(resultado.netWeightKg).toBe(17);
    expect(resultado.totalLossKg).toBe(3);
    expect(resultado.lossPercent).toBe(15);
  });

  it('deve considerar o peso após descongelamento', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 22,
      thawedWeightKg: 20,
      trimLossKg: 1,
      rejectLossKg: 0.5,
      category: 'aves',
    });

    expect(resultado.netWeightKg).toBe(18.5);
    expect(resultado.totalLossKg).toBe(3.5);
    expect(resultado.lossPercent).toBe(15.91);
    expect(resultado.actualCorrectionFactor).toBe(1.19);
    expect(resultado.status).toBe('acima_do_limite');
  });

  it('deve respeitar o limite de perda personalizado', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 2,
      rejectLossKg: 0,
      maxAllowedLossPercent: 25,
    });

    expect(resultado.maxAllowedLossPercent).toBe(25);
    expect(resultado.status).toBe('dentro_da_meta');
  });

  it('deve impedir peso líquido negativo', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: 10,
      trimLossKg: 12,
      rejectLossKg: 2,
    });

    expect(resultado.netWeightKg).toBe(0);
    expect(resultado.totalLossKg).toBe(10);
    expect(resultado.actualCorrectionFactor).toBe(1);
  });

  it('deve tratar valores negativos de entrada como zero', () => {
    const resultado = calculateProteinYield({
      grossWeightKg: -10,
      trimLossKg: -2,
      rejectLossKg: -1,
    });

    expect(resultado.netWeightKg).toBe(0);
    expect(resultado.totalLossKg).toBe(0);
    expect(resultado.lossPercent).toBe(0);
    expect(resultado.actualCorrectionFactor).toBe(1);
  });
});

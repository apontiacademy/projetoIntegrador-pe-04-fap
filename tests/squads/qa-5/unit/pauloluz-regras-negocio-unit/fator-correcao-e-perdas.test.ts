import { describe, expect, it } from 'vitest';
import { calculateProteinYield } from '../../../../../src/domain/stockRules';

describe('Fator de correção e perdas no beneficiamento', () => {
  it('classifica a perda exatamente no limite da categoria como dentro da meta', () => {
    const resultado = calculateProteinYield({
      category: 'aves',
      grossWeightKg: 20,
      trimLossKg: 3,
      rejectLossKg: 0,
    });

    // A perda de 3 kg sobre 20 kg corresponde a 15%.
    expect(resultado.lossPercent).toBe(15);
    // Sem limite personalizado, vale o limite padrão de aves.
    expect(resultado.maxAllowedLossPercent).toBe(15);
    // A regra classifica como acima do limite apenas as perdas superiores a ele.
    expect(resultado.status).toBe('dentro_da_meta');
  });

  it.each([0, -1])('usa o limite da categoria quando o limite personalizado é %s', (limite) => {
    const resultado = calculateProteinYield({
      category: 'bovino',
      grossWeightKg: 50,
      trimLossKg: 8.5,
      rejectLossKg: 0,
      maxAllowedLossPercent: limite,
    });

    // Um limite de 18% distingue o padrão de bovinos do padrão geral de 15%.
    expect(resultado.maxAllowedLossPercent).toBe(18);
    // A perda de 17% fica dentro da meta com o limite da categoria.
    expect(resultado.status).toBe('dentro_da_meta');
  });
});

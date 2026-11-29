/**
 * Testes unitários de isExpiringSoon (src/domain/stockRules.ts).
 * Regra: o lote entra no alerta "vencendo" quando faltam de 0 a 7 dias para a validade.
 * Técnicas: particionamento de equivalência e análise de valor-limite (-1/0/1 e 6/7/8).
 * Casos: CT14–CT23.
 * Cenários de negócio: tests/squads/qa-5/gherkin/anthony-estoque-pvps-gherkin/estoque-pvps.feature
 */
import { describe, it, expect } from 'vitest';
import { isExpiringSoon } from '../../../../../src/domain/stockRules';

describe('isExpiringSoon - Alerta de vencimento (até 7 dias)', () => {
  it.each([
    { caso: 'CT14', dias: -1, esperado: false }, // já venceu: é "vencido", não "vencendo"
    { caso: 'CT15', dias: 0, esperado: true }, // vence hoje (limite de baixo)
    { caso: 'CT16', dias: 1, esperado: true }, // vence amanhã
    { caso: 'CT17', dias: 6, esperado: true }, // dentro da janela
    { caso: 'CT18', dias: 7, esperado: true }, // exatamente 7 dias (limite de cima)
    { caso: 'CT19', dias: 8, esperado: false }, // logo depois da janela
    { caso: 'CT20', dias: 999, esperado: false }, // lote sem validade cadastrada
  ])('$caso - com $dias dia(s) para vencer retorna $esperado', ({ dias, esperado }) => {
    // Quando: verifico o alerta com o limite padrão (7 dias)
    const resultado = isExpiringSoon(dias);

    // Então: só alerta entre 0 e 7 dias, incluindo as duas pontas
    expect(resultado).toBe(esperado);
  });

  it('CT21 - o valor -0 (vence hoje no fuso de Brasília) também alerta', () => {
    // Dado: calculateExpirationDiffDays devolve -0 para a validade de hoje em UTC-3
    const diasParaVencer = -0;

    // Quando: verifico o alerta
    const resultado = isExpiringSoon(diasParaVencer);

    // Então: -0 é tratado como 0, ou seja, "vence hoje" e entra no alerta
    expect(resultado).toBe(true);
  });

  it.each([
    { caso: 'CT22', dias: 3, esperado: true },
    { caso: 'CT23', dias: 4, esperado: false },
  ])('$caso - com limite personalizado de 3 dias, $dias dia(s) retorna $esperado', ({ dias, esperado }) => {
    // Quando: uso um limite de alerta de 3 dias no lugar do padrão
    const resultado = isExpiringSoon(dias, 3);

    // Então: o limite informado substitui o padrão de 7 dias
    expect(resultado).toBe(esperado);
  });
});

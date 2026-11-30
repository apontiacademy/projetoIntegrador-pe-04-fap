/**
 * Testes unitários da situação do insumo (src/domain/stockRules.ts):
 * determineStockStatus e isStockBelowSafetyLevel.
 * Regras: a situação segue a prioridade vencido > baixo > vencendo > normal,
 * e o estoque é "baixo" quando o saldo é menor ou igual ao mínimo.
 * Técnicas: tabela de decisão (8 combinações) e análise de valor-limite (399/400/401).
 * Casos: CT24–CT35.
 * Cenários de negócio: tests/squads/qa-5/gherkin/anthony-estoque-pvps-gherkin/status-estoque.feature
 */
import { describe, it, expect } from 'vitest';
import { determineStockStatus, isStockBelowSafetyLevel } from '../../../../../src/domain/stockRules';

describe('determineStockStatus - Situação do insumo por prioridade de risco', () => {
  it.each([
    { caso: 'CT24', vencido: false, baixo: false, vencendo: false, esperado: 'normal' },
    { caso: 'CT25', vencido: false, baixo: false, vencendo: true, esperado: 'vencendo' },
    { caso: 'CT26', vencido: false, baixo: true, vencendo: false, esperado: 'baixo' },
    { caso: 'CT27', vencido: false, baixo: true, vencendo: true, esperado: 'baixo' }, // baixo tem prioridade sobre vencendo
    { caso: 'CT28', vencido: true, baixo: false, vencendo: false, esperado: 'vencido' },
    { caso: 'CT29', vencido: true, baixo: false, vencendo: true, esperado: 'vencido' }, // não ocorre na tela, mas a função aceita
    { caso: 'CT30', vencido: true, baixo: true, vencendo: false, esperado: 'vencido' }, // vencido tem prioridade sobre baixo
    { caso: 'CT31', vencido: true, baixo: true, vencendo: true, esperado: 'vencido' }, // não ocorre na tela, mas a função aceita
  ])(
    '$caso - vencido=$vencido, baixo=$baixo, vencendo=$vencendo retorna $esperado',
    ({ vencido, baixo, vencendo, esperado }) => {
      // Quando: determino a situação (atenção à ordem dos parâmetros: baixo, vencendo, vencido)
      const resultado = determineStockStatus(baixo, vencendo, vencido);

      // Então: vale a condição de maior risco
      expect(resultado).toBe(esperado);
    }
  );

  it('CT32 - sem informar se está vencido, considera que não está', () => {
    // Quando: chamo só com "baixo" e "vencendo" (o terceiro parâmetro fica no padrão)
    const resultado = determineStockStatus(false, true);

    // Então: o padrão é "não vencido", então a situação é "vencendo"
    expect(resultado).toBe('vencendo');
  });
});

describe('isStockBelowSafetyLevel - Estoque abaixo do mínimo', () => {
  it.each([
    { caso: 'CT33', saldo: 401, esperado: false }, // 1 kg acima do mínimo
    { caso: 'CT34', saldo: 400, esperado: true }, // exatamente no mínimo: já conta como baixo
    { caso: 'CT35', saldo: 399, esperado: true }, // 1 kg abaixo do mínimo
  ])('$caso - saldo de $saldo kg com mínimo de 400 kg retorna $esperado', ({ saldo, esperado }) => {
    // Dado: o estoque mínimo do arroz é 400 kg (dados de demonstração do sistema)
    const estoqueMinimo = 400;

    // Quando: verifico se o saldo atingiu o mínimo
    const resultado = isStockBelowSafetyLevel(saldo, estoqueMinimo);

    // Então: saldo menor OU IGUAL ao mínimo é estoque baixo
    expect(resultado).toBe(esperado);
  });
});
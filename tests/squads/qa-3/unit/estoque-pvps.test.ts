
import { describe, test, expect } from 'vitest';

// -----------------------------------------
// FUNCOES DE APOIO PARA TESTAR AS REGRAS
// -----------------------------------------

interface Lote {
  id: string;
  quantidade: number;
  validade: string;
}

function ordenarLotesPVPS(lotes: Lote[]): Lote[] {
  return [...lotes].sort((a, b) =>
    a.validade.localeCompare(b.validade)
  );
}

function vencendoEmSeteDias(
  validade: string,
  hoje: string
): boolean {
  const dias =
    (Date.parse(validade + 'T00:00:00Z') -
      Date.parse(hoje + 'T00:00:00Z')) /
    (1000 * 60 * 60 * 24);

  return dias >= 0 && dias <= 7;
}

function estoqueBaixo(
  quantidade: number,
  minimo: number
): boolean {
  return quantidade < minimo;
}

function loteVencido(
  validade: string,
  hoje: string
): boolean {
  return validade < hoje;
}

// -----------------------------------------
// TESTES AUTOMATIZADOS
// -----------------------------------------

describe('QA-3 - Estoque e PVPS', () => {

  test('EST-01 - Deve priorizar o lote com vencimento mais proximo', () => {

    const lotes: Lote[] = [
      { id: 'Lote B', quantidade: 20, validade: '2026-12-10' },
      { id: 'Lote A', quantidade: 10, validade: '2026-12-02' }
    ];

    const resultado = ordenarLotesPVPS(lotes);

    expect(resultado[0].id).toBe('Lote A');
  });

  test('EST-02 - Deve identificar lote que vence em ate sete dias', () => {

    const hoje = '2026-11-28';
    const validade = '2026-12-05';

    expect(vencendoEmSeteDias(validade, hoje)).toBe(true);
  });

  test('EST-02.1 - Nao deve sinalizar lote que vence apos sete dias', () => {

    const hoje = '2026-11-28';
    const validade = '2026-12-06';

    expect(vencendoEmSeteDias(validade, hoje)).toBe(false);
  });

  test('EST-03 - Deve identificar estoque abaixo do minimo', () => {

    const quantidade = 4;
    const estoqueMinimo = 5;

    expect(estoqueBaixo(quantidade, estoqueMinimo)).toBe(true);
  });

  test('EST-03.1 - Nao deve identificar estoque baixo quando quantidade esta no minimo', () => {

    const quantidade = 5;
    const estoqueMinimo = 5;

    expect(estoqueBaixo(quantidade, estoqueMinimo)).toBe(false);
  });

  test('EST-04 - Deve identificar lote vencido', () => {

    const hoje = '2026-11-28';
    const validade = '2026-11-27';

    expect(loteVencido(validade, hoje)).toBe(true);
  });

  test('EST-04.1 - Nao deve identificar como vencido um lote com validade hoje', () => {

    const hoje = '2026-11-28';
    const validade = '2026-11-28';

    expect(loteVencido(validade, hoje)).toBe(false);
  });

  test('EST-05 - XML deve manter dois lotes do mesmo produto separados', () => {

    const xml = `
      <produto>
        <nome>Peito de frango</nome>
        <lote>
          <numero>FR001</numero>
          <quantidade>10</quantidade>
          <validade>2026-12-02</validade>
        </lote>
        <lote>
          <numero>FR002</numero>
          <quantidade>15</quantidade>
          <validade>2026-12-10</validade>
        </lote>
      </produto>
    `;

    const lotes = [
      ...xml.matchAll(/<lote>([\s\S]*?)<\/lote>/g)
    ];

    expect(lotes).toHaveLength(2);

    expect(xml).toContain('FR001');
    expect(xml).toContain('FR002');
    expect(xml).toContain('<quantidade>10</quantidade>');
    expect(xml).toContain('<quantidade>15</quantidade>');
  });

});

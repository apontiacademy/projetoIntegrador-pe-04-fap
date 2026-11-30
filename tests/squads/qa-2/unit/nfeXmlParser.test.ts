// @vitest-environment jsdom
// Cobre: acougue-compras-nfe.feature

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { parseNfeXmlToIngredients } from '../../../../src/utils/nfeXmlParser';

function montarNota(itens: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc>
  <NFe>
    <infNFe>
      <ide>
        <nNF>1234</nNF>
        <dhEmi>2026-11-28T10:00:00-03:00</dhEmi>
      </ide>
      <emit>
        <CNPJ>12345678000199</CNPJ>
        <xNome>Frigorifico Teste LTDA</xNome>
        <xFant>Frigorifico Teste</xFant>
      </emit>
      ${itens}
    </infNFe>
  </NFe>
</nfeProc>`;
}

function montarItem(nome: string, quantidade: number, rastros = ''): string {
  return `<det>
    <prod>
      <xProd>${nome}</xProd>
      <uCom>KG</uCom>
      <qCom>${quantidade}</qCom>
      <vUnCom>32.50</vUnCom>
      <vProd>${quantidade * 32.5}</vProd>
      ${rastros}
    </prod>
  </det>`;
}

function montarRastro(lote: string, quantidade: number, validade: string): string {
  return `<rastro><nLote>${lote}</nLote><qLote>${quantidade}</qLote><dVal>${validade}</dVal></rastro>`;
}

describe('parseNfeXmlToIngredients', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-30'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('CT319 - lê os dados da nota e do fornecedor', () => {
    const resultado = parseNfeXmlToIngredients(montarNota(montarItem('ALCATRA BOVINA', 10)));

    expect(resultado.invoiceNumber).toBe('1234');
    expect(resultado.supplierName).toBe('Frigorifico Teste');
    expect(resultado.supplierCnpj).toBe('12345678000199');
    expect(resultado.issueDate).toBe('2026-11-28');
    expect(resultado.items).toHaveLength(1);
    expect(resultado.items[0].category).toBe('carnes');
    expect(resultado.items[0].unitCost).toBe(32.5);
  });

  it('CT320 - guarda vários lotes <rastro> do mesmo item ordenados pela validade', () => {
    const rastros =
      montarRastro('L-TARDE', 6, '2027-01-20') +
      montarRastro('L-CEDO', 4, '2026-12-15');

    const resultado = parseNfeXmlToIngredients(montarNota(montarItem('PEITO DE FRANGO', 10, rastros)));
    const item = resultado.items[0];

    expect(item.batches).toHaveLength(2);
    expect(item.batches?.map((lote) => lote.lotNumber)).toEqual(['L-CEDO', 'L-TARDE']);
    expect(item.batches?.map((lote) => lote.quantity)).toEqual([4, 6]);
    expect(item.lotNumber).toBe('L-CEDO (+1 lotes)');
    expect(item.expirationDate).toBe('2026-12-15');
  });

  it('CT321 - divide a quantidade entre os lotes quando o <qLote> não vem na nota', () => {
    const rastros =
      '<rastro><nLote>A</nLote><dVal>2026-12-10</dVal></rastro>' +
      '<rastro><nLote>B</nLote><dVal>2026-12-20</dVal></rastro>';

    const resultado = parseNfeXmlToIngredients(montarNota(montarItem('PATINHO BOVINO', 10, rastros)));

    expect(resultado.items[0].batches?.map((lote) => lote.quantity)).toEqual([5, 5]);
  });

  it('CT322 - XML inválido retorna aviso e nenhum item', () => {
    const resultado = parseNfeXmlToIngredients('<nfeProc><NFe>');

    expect(resultado.items).toHaveLength(0);
    expect(resultado.warnings).toContain('O arquivo XML informado não é uma NF-e válida ou está malformado.');
  });

  it('CT323 - nota sem itens retorna aviso', () => {
    const resultado = parseNfeXmlToIngredients(montarNota(''));

    expect(resultado.items).toHaveLength(0);
    expect(resultado.warnings).toContain('Nenhum item (<det>) encontrado no XML da NF-e.');
  });

  it('CT324 - ignora item com quantidade zerada', () => {
    const itens = montarItem('ARROZ BRANCO', 0) + montarItem('FEIJAO CARIOCA', 5);

    const resultado = parseNfeXmlToIngredients(montarNota(itens));

    expect(resultado.items.map((item) => item.name)).toEqual(['FEIJAO CARIOCA']);
    expect(resultado.warnings).toContain('"ARROZ BRANCO" com quantidade zerada foi ignorado.');
  });
});

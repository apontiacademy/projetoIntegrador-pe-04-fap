
/**
 * @vitest-environment jsdom
 */

import { describe, it, expect } from 'vitest';
import { parseNfeXmlToIngredients } from '../../../../../src/utils/nfeXmlParser';

describe('parseNfeXmlToIngredients - Importação de NF-e', () => {
  const xmlValido = `
    <nfeProc>
      <NFe>
        <infNFe>
          <ide>
            <nNF>12345</nNF>
            <dhEmi>2026-11-27T10:00:00</dhEmi>
          </ide>
          <emit>
            <CNPJ>12345678000199</CNPJ>
            <xNome>Fornecedor Teste</xNome>
          </emit>
          <det nItem="1">
            <prod>
              <cProd>001</cProd>
              <xProd>Peito de Frango Resfriado</xProd>
              <uCom>KG</uCom>
              <qCom>10</qCom>
              <vUnCom>20.50</vUnCom>
              <vProd>205.00</vProd>
              <rastro>
                <nLote>LOTE-B</nLote>
                <qLote>4</qLote>
                <dVal>2027-06-30</dVal>
              </rastro>
              <rastro>
                <nLote>LOTE-A</nLote>
                <qLote>6</qLote>
                <dVal>2027-01-30</dVal>
              </rastro>
            </prod>
          </det>
        </infNFe>
      </NFe>
    </nfeProc>
  `;

  it('deve extrair os dados principais da nota fiscal', () => {
    const resultado = parseNfeXmlToIngredients(xmlValido);

    expect(resultado.invoiceNumber).toBe('12345');
    expect(resultado.supplierName).toBe('Fornecedor Teste');
    expect(resultado.supplierCnpj).toBe('12345678000199');
    expect(resultado.issueDate).toBe('2026-11-27');
  });

  it('deve importar o ingrediente com quantidade, unidade e custo corretos', () => {
    const resultado = parseNfeXmlToIngredients(xmlValido);

    expect(resultado.items).toHaveLength(1);

    const ingrediente = resultado.items[0];

    expect(ingrediente.name).toBe('Peito de Frango Resfriado');
    expect(ingrediente.unit).toBe('kg');
    expect(ingrediente.currentStock).toBe(10);
    expect(ingrediente.unitCost).toBe(20.5);
    expect(ingrediente.category).toBe('carnes');
    expect(ingrediente.supplier).toBe('Fornecedor Teste');
  });

  it('deve preservar e ordenar os lotes pela validade mais próxima', () => {
    const resultado = parseNfeXmlToIngredients(xmlValido);

    const ingrediente = resultado.items[0];

    expect(ingrediente.batches).toHaveLength(2);
    expect(ingrediente.batches?.[0].lotNumber).toBe('LOTE-A');
    expect(ingrediente.batches?.[1].lotNumber).toBe('LOTE-B');
    expect(ingrediente.lotNumber).toBe('LOTE-A (+1 lotes)');
    expect(ingrediente.expirationDate).toBe('2027-01-30');
  });

  it('deve calcular o custo unitário usando o valor total quando necessário', () => {
    const xml = `
      <nfeProc>
        <NFe>
          <infNFe>
            <ide><nNF>100</nNF></ide>
            <det>
              <prod>
                <xProd>Arroz</xProd>
                <uCom>KG</uCom>
                <qCom>5</qCom>
                <vUnCom>0</vUnCom>
                <vProd>25</vProd>
              </prod>
            </det>
          </infNFe>
        </NFe>
      </nfeProc>
    `;

    const resultado = parseNfeXmlToIngredients(xml);

    expect(resultado.items[0].unitCost).toBe(5);
  });

  it('deve retornar aviso quando o XML estiver malformado', () => {
    const resultado = parseNfeXmlToIngredients('<nfeProc><NFe>');

    expect(resultado.items).toHaveLength(0);
    expect(resultado.warnings).toContain(
      'O arquivo XML informado não é uma NF-e válida ou está malformado.'
    );
  });

  it('deve ignorar produtos com quantidade zerada', () => {
    const xml = `
      <nfeProc>
        <NFe>
          <infNFe>
            <ide><nNF>200</nNF></ide>
            <det>
              <prod>
                <xProd>Carne Bovina</xProd>
                <uCom>KG</uCom>
                <qCom>0</qCom>
                <vUnCom>30</vUnCom>
                <vProd>0</vProd>
              </prod>
            </det>
          </infNFe>
        </NFe>
      </nfeProc>
    `;

    const resultado = parseNfeXmlToIngredients(xml);

    expect(resultado.items).toHaveLength(0);
    expect(resultado.warnings).toContain(
      '"Carne Bovina" com quantidade zerada foi ignorado.'
    );
  });

  it('deve avisar quando a nota não possuir itens', () => {
    const xml = `
      <nfeProc>
        <NFe>
          <infNFe>
            <ide><nNF>300</nNF></ide>
          </infNFe>
        </NFe>
      </nfeProc>
    `;

    const resultado = parseNfeXmlToIngredients(xml);

    expect(resultado.items).toHaveLength(0);
    expect(resultado.warnings).toContain(
      'Nenhum item (<det>) encontrado no XML da NF-e.'
    );
  });
});

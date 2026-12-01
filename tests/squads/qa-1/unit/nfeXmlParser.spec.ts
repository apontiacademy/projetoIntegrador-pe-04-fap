
/**
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseNfeXmlToIngredients } from '../../../../src/utils/nfeXmlParser';

const createXml = (products = '') => `
  <nfeProc>
    <NFe>
      <infNFe>
        <ide>
          <nNF>12345</nNF>
          <dhEmi>2026-11-30T10:00:00-03:00</dhEmi>
        </ide>
        <emit>
          <CNPJ>12345678000199</CNPJ>
          <xNome>Fornecedor Teste LTDA</xNome>
          <xFant>Fornecedor Teste</xFant>
        </emit>
        ${products}
      </infNFe>
    </NFe>
  </nfeProc>
`;

const createProduct = (
  name = 'ARROZ TIPO 1',
  unit = 'KG',
  quantity = '10',
  unitPrice = '5.50',
  extra = '',
) => `
  <det>
    <prod>
      <xProd>${name}</xProd>
      <uCom>${unit}</uCom>
      <qCom>${quantity}</qCom>
      <vUnCom>${unitPrice}</vUnCom>
      <vProd>${Number(quantity) * Number(unitPrice)}</vProd>
      ${extra}
    </prod>
  </det>
`;

describe('parseNfeXmlToIngredients', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('deve extrair os dados principais da nota fiscal', () => {
    const result = parseNfeXmlToIngredients(createXml(createProduct()));

    expect(result.invoiceNumber).toBe('12345');
    expect(result.supplierName).toBe('Fornecedor Teste');
    expect(result.supplierCnpj).toBe('12345678000199');
    expect(result.issueDate).toBe('2026-11-30');
  });

  it('deve converter a unidade KG para kg', () => {
    const result = parseNfeXmlToIngredients(
      createXml(createProduct('ARROZ', 'KG')),
    );

    expect(result.items[0].unit).toBe('kg');
  });

  it('deve converter a unidade GR para g', () => {
    const result = parseNfeXmlToIngredients(
      createXml(createProduct('FARINHA', 'GR')),
    );

    expect(result.items[0].unit).toBe('g');
  });

  it('deve classificar carnes corretamente', () => {
    const result = parseNfeXmlToIngredients(
      createXml(createProduct('PEITO DE FRANGO')),
    );

    expect(result.items[0].category).toBe('carnes');
    expect(result.items[0].itemType).toBe('alimento');
  });

  it('deve classificar produtos lácteos corretamente', () => {
    const result = parseNfeXmlToIngredients(
      createXml(createProduct('LEITE INTEGRAL')),
    );

    expect(result.items[0].category).toBe('laticinios');
  });

  it('deve classificar embalagens como descartáveis', () => {
    const result = parseNfeXmlToIngredients(
      createXml(createProduct('EMBALAGEM MARMITEX')),
    );

    expect(result.items[0].category).toBe('descartaveis');
    expect(result.items[0].itemType).toBe('descartavel');
  });

  it('deve calcular o custo unitário usando o valor total quando necessário', () => {
    const xml = createXml(`
      <det>
        <prod>
          <xProd>ARROZ</xProd>
          <uCom>KG</uCom>
          <qCom>10</qCom>
          <vUnCom>0</vUnCom>
          <vProd>55</vProd>
        </prod>
      </det>
    `);

    const result = parseNfeXmlToIngredients(xml);

    expect(result.items[0].unitCost).toBe(5.5);
  });

  it('deve ignorar produtos com quantidade zerada', () => {
    const result = parseNfeXmlToIngredients(
      createXml(createProduct('ARROZ TIPO 1', 'KG', '0')),
    );

    expect(result.items).toHaveLength(0);
  });

  it('deve preservar os lotes e ordená-los pela validade mais próxima', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-30T12:00:00'));

    const xml = createXml(
      createProduct(
        'ARROZ',
        'KG',
        '20',
        '5.50',
        `
          <rastro>
            <nLote>LOTE-02</nLote>
            <qLote>10</qLote>
            <dVal>2027-03-15</dVal>
          </rastro>
          <rastro>
            <nLote>LOTE-01</nLote>
            <qLote>10</qLote>
            <dVal>2027-01-15</dVal>
          </rastro>
        `,
      ),
    );

    const result = parseNfeXmlToIngredients(xml);
    const item = result.items[0];

    expect(item.batches).toHaveLength(2);
    expect(item.batches?.[0].lotNumber).toBe('LOTE-01');
    expect(item.batches?.[1].lotNumber).toBe('LOTE-02');
    expect(item.lotNumber).toBe('LOTE-01 (+1 lotes)');
    expect(item.expirationDate).toBe('2027-01-15');
  });

  it('deve retornar aviso quando o XML não possui itens', () => {
    const result = parseNfeXmlToIngredients(createXml());

    expect(result.items).toHaveLength(0);
    expect(result.warnings).toContain(
      'Nenhum item (<det>) encontrado no XML da NF-e.',
    );
  });

  it('deve rejeitar XML malformado', () => {
    const result = parseNfeXmlToIngredients('<nfeProc><NFe>');

    expect(result.items).toHaveLength(0);
    expect(result.warnings).toContain(
      'O arquivo XML informado não é uma NF-e válida ou está malformado.',
    );
  });
});

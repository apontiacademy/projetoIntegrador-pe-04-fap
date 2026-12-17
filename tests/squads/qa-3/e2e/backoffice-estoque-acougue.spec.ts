import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import {
  calculateProteinYield,
  consumeStockPVPS,
  DEFAULT_PROTEIN_LOSS_LIMITS,
  enrichIngredientsWithStockRules,
} from '../../../../src/domain/stockRules';
import { parseNfeXmlToIngredients } from '../../../../src/utils/nfeXmlParser';
import { labApiOrigin, openLabApi } from '../lab-api';

// O parser real da NF-e usa o DOMParser do navegador; no Node ele vem do jsdom
// (carregado com require para dispensar o pacote de tipos @types/jsdom).
const { JSDOM } = createRequire(import.meta.url)('jsdom');
Object.assign(globalThis, { DOMParser: new JSDOM('').window.DOMParser });

const ptNumber = (value: number, digits: number) =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

const isoDay = (offsetDays: number) =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

// Dados 100% sintéticos: fornecedor, CNPJ, lotes e nome do produto levam o token do caso.
const token = randomUUID().slice(0, 8).toUpperCase();
const produto = `PEITO DE FRANGO APONTI QA3 ${token}`;
const fornecedor = `Fornecedor Sintetico QA3 ${token}`;
const loteTardio = `QA3-${token}-A`;
const loteProximo = `QA3-${token}-B`;
const validadeTardia = isoDay(45);
const validadeProxima = isoDay(25);
const quantidadeNota = 50;
const pesoBrutoKg = 20; // igual ao lote de validade mais próxima, para exercitar o PVPS

function buildNfeXml() {
  const rastros = [
    { lote: loteTardio, qtd: 30, validade: validadeTardia },
    { lote: loteProximo, qtd: 20, validade: validadeProxima },
  ].map((r) => `<rastro><nLote>${r.lote}</nLote><qLote>${r.qtd.toFixed(3)}</qLote><dVal>${r.validade}</dVal></rastro>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><NFe><infNFe versao="4.00">
<ide><nNF>${Date.now().toString().slice(-9)}</nNF><dhEmi>${isoDay(0)}T08:00:00-03:00</dhEmi></ide>
<emit><CNPJ>99999999000199</CNPJ><xNome>${fornecedor}</xNome><xFant>${fornecedor}</xFant></emit>
<det nItem="1"><prod><cProd>QA3-001</cProd><xProd>${produto}</xProd><uCom>KG</uCom><qCom>${quantidadeNota.toFixed(4)}</qCom><vUnCom>12.5000</vUnCom><vProd>${(quantidadeNota * 12.5).toFixed(2)}</vProd>${rastros}</prod></det>
</infNFe></NFe></nfeProc>`;
}

function requiredPin(name: string) {
  const pin = process.env[name];
  if (!pin || !/^\d{4}$/.test(pin)) throw new Error(`Defina o PIN Lab em ${name}.`);
  return pin;
}

async function enterBackoffice(page: Page, pin: string) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  const digitos = [...pin];
  for (const digit of digitos.slice(0, -1)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  // Ao entrar, o app faz uma carga inicial do Supabase (fetchCloudData em src/App.tsx) e SUBSTITUI as listas
  // locais pelo resultado. Se o teste importar a NF-e antes de essa carga terminar, o item recém-importado
  // some da tela. Por isso esperamos as leituras terminarem antes de qualquer ação (preparado antes do último clique).
  const cargaInicial = ['ingredients', 'stock_movements', 'protein_processing_logs'].map((tabela) =>
    page.waitForResponse((response) => response.request().method() === 'GET'
      && response.url().startsWith(`${labApiOrigin}/rest/v1/${tabela}`), { timeout: 30_000 }));
  await page.getByRole('button', { name: digitos[digitos.length - 1], exact: true }).click();
  await expect(page.getByRole('button', { name: /Açougue \/ Proteínas/ })).toBeVisible();
  await Promise.all(cargaInicial);
  await page.waitForLoadState('networkidle');
}

test.describe.configure({ mode: 'serial' });

test.describe('NF-e, açougue e Kardex no Backoffice', () => {
  const xml = buildNfeXml();
  // Valores esperados vêm das funções reais do código, não de números copiados.
  const nfe = parseNfeXmlToIngredients(xml);
  const esperado = nfe.items[0];
  const baixaEsperada = consumeStockPVPS(esperado?.batches ?? [], pesoBrutoKg);
  const rendimento = calculateProteinYield({
    grossWeightKg: pesoBrutoKg,
    thawedWeightKg: 19.5,
    trimLossKg: 1.5,
    rejectLossKg: 0.5,
    category: 'aves',
  });
  const nomeBeneficiamento = `${produto} (Limpeza / Beneficiamento)`;

  let context: BrowserContext;
  let page: Page;
  const criados = { ingredientId: '', logId: '', movementIds: [] as string[] };

  test.beforeAll(async ({ browser }) => {
    const baseURL = test.info().project.use.baseURL!;
    context = await browser.newContext({ baseURL, locale: 'pt-BR', serviceWorkers: 'block' });

    // Permite só as gravações do cenário e guarda os IDs criados para a limpeza.
    const allowWrite = async (path: string, payload: unknown) => {
      const rows = Array.isArray(payload) ? payload : [payload];
      if (rows.length !== 1 || typeof rows[0] !== 'object' || rows[0] === null) return false;
      const row = rows[0] as Record<string, unknown>;
      if (path === '/rest/v1/ingredients') {
        if (criados.ingredientId) return row.id === criados.ingredientId;
        if (row.name !== produto || !/^ing-nfe-\d+-0$/.test(String(row.id))) return false;
        // O ID gerado pelo aplicativo não pode existir antes da gravação.
        const api = await openLabApi();
        try {
          const lookup = await api.get(path, { params: { select: 'id', id: `eq.${row.id}` } });
          if (!lookup.ok() || (await lookup.json()).length !== 0) return false;
        } finally {
          await api.dispose();
        }
        criados.ingredientId = String(row.id);
        return true;
      }
      if (!criados.ingredientId) return false;
      if (path === '/rest/v1/stock_movements') {
        if (row.ingredient_id !== criados.ingredientId || !/^mov-\d+-[a-z0-9]+$/.test(String(row.id))) return false;
        criados.movementIds.push(String(row.id));
        return true;
      }
      if (path === '/rest/v1/protein_processing_logs') {
        if (criados.logId || row.ingredient_id !== criados.ingredientId
            || !/^prot-log-\d+$/.test(String(row.id)) || !String(row.item_name).includes(token)) return false;
        criados.logId = String(row.id);
        return true;
      }
      return false;
    };

    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== baseURL && url.origin !== labApiOrigin) return route.abort();
      if (['GET', 'HEAD', 'OPTIONS'].includes(request.method())) return route.continue();
      if (url.origin !== labApiOrigin || request.method() !== 'POST'
          || !(await allowWrite(url.pathname, request.postDataJSON()))) {
        return route.abort();
      }
      const result = await route.fetch({ maxRedirects: 0 });
      await route.fulfill({ response: result });
    });
    page = await context.newPage();
    page.setDefaultTimeout(15_000);
  });

  test.afterAll(async () => {
    const api = await openLabApi();
    try {
      // Remove somente o que este arquivo criou, usando os IDs capturados.
      if (criados.logId) {
        expect((await api.delete('/rest/v1/protein_processing_logs', { params: { id: `eq.${criados.logId}` } })).status()).toBe(204);
      }
      if (criados.ingredientId) {
        expect((await api.delete('/rest/v1/stock_movements', { params: { ingredient_id: `eq.${criados.ingredientId}` } })).status()).toBe(204);
        expect((await api.delete('/rest/v1/ingredients', { params: { id: `eq.${criados.ingredientId}` } })).status()).toBe(204);
        for (const [table, filter] of [
          ['ingredients', { id: `eq.${criados.ingredientId}` }],
          ['stock_movements', { ingredient_id: `eq.${criados.ingredientId}` }],
        ] as const) {
          const remaining = await api.get(`/rest/v1/${table}`, { params: { select: 'id', ...filter } });
          expect(await remaining.json(), `limpeza de ${table}`).toEqual([]);
        }
      }
    } finally {
      await api.dispose();
      await context?.close();
    }
  });

  test('importa a NF-e sintética e confere item, lote e validade para PVPS', async () => {
    // Pré-condições calculadas pelo parser e pelas regras reais.
    expect(nfe.warnings).toEqual([]);
    expect(nfe.items).toHaveLength(1);
    expect(esperado.batches!.map((b) => b.lotNumber)).toEqual([loteProximo, loteTardio]);
    expect(esperado.lotNumber).toBe(`${loteProximo} (+1 lotes)`);
    expect(esperado.expirationDate).toBe(validadeProxima);
    const [enriquecido] = enrichIngredientsWithStockRules(nfe.items);
    expect(enriquecido).toMatchObject({ currentStock: quantidadeNota, status: 'normal', activeBatchesCount: 2 });

    await enterBackoffice(page, requiredPin('QA3_STOCK_PIN'));
    await page.getByRole('button', { name: 'Importar', exact: true }).click();
    const modal = page.getByRole('dialog');
    await modal.locator('input[type="file"]').setInputFiles({
      name: `nfe-qa3-${token}.xml`,
      mimeType: 'text/xml',
      buffer: Buffer.from(xml, 'utf-8'),
    });
    await expect(modal.getByRole('table')).toContainText(produto);

    const posted = page.waitForResponse((response) => response.url().startsWith(`${labApiOrigin}/rest/v1/ingredients`)
      && response.request().method() === 'POST', { timeout: 15_000 });
    await modal.getByRole('button', { name: /^Importar 1 insumos?$/ }).click();
    expect((await posted).status()).toBe(201);
    expect(criados.ingredientId, 'ID do insumo criado pela importação').toMatch(/^ing-nfe-\d+-0$/);

    // Persistência: item, lotes e validade gravados no Supabase.
    const api = await openLabApi();
    try {
      const saved = await api.get('/rest/v1/ingredients', {
        params: { select: '*', id: `eq.${criados.ingredientId}` },
      });
      expect(saved.status()).toBe(200);
      const [row] = await saved.json() as Record<string, unknown>[];
      expect(row).toMatchObject({
        name: produto,
        category: esperado.category,
        item_type: 'alimento',
        unit: 'kg',
        current_stock: quantidadeNota,
        unit_cost: esperado.unitCost,
        supplier: fornecedor,
        lot_number: esperado.lotNumber,
        expiration_date: validadeProxima,
        status: 'normal',
      });
      const lotes = (row.batches as Array<Record<string, unknown>>)
        .map((b) => ({ lotNumber: b.lotNumber, quantity: b.quantity, expirationDate: b.expirationDate }));
      expect(lotes, 'lotes <rastro> em ordem PVPS (validade mais próxima primeiro)').toEqual([
        { lotNumber: loteProximo, quantity: 20, expirationDate: validadeProxima },
        { lotNumber: loteTardio, quantity: 30, expirationDate: validadeTardia },
      ]);
    } finally {
      await api.dispose();
    }

    // Tela: lote e validade PVPS no almoxarifado e a ordem dos lotes no detalhe do item.
    // Garante a aba Itens e filtra pelo token do teste, para a linha não depender do tamanho da lista do Lab.
    await page.getByRole('button', { name: /^Itens \(/ }).click();
    await page.getByPlaceholder('Buscar insumo, marca, lote...').fill(token);
    const linha = page.getByRole('row').filter({ hasText: produto });
    await expect(linha).toContainText(`${loteProximo} (+1 lotes)`);
    await expect(linha).toContainText(validadeProxima);
    await expect(linha).toContainText(new RegExp(`${ptNumber(quantidadeNota, 1)}\\s*kg`));
    await linha.getByRole('button', { name: produto }).click();
    const lotesNaTela = page.locator('strong').filter({ hasText: /^Lote QA3-/ });
    await expect(lotesNaTela).toHaveCount(2);
    expect((await lotesNaTela.allTextContents()).map((t) => t.split(' ')[1])).toEqual([loteProximo, loteTardio]);
    await page.keyboard.press('Escape');
  });

  test('registra o beneficiamento e confere peso líquido, fator de correção e baixa', async () => {
    expect(criados.ingredientId, 'depende da importação do teste anterior').not.toBe('');
    expect(rendimento).toMatchObject({ netWeightKg: 17.5, actualCorrectionFactor: 1.14, status: 'dentro_da_meta' });

    await page.getByRole('button', { name: /Açougue \/ Proteínas/ }).click();
    await page.getByRole('button', { name: 'Registrar Beneficiamento' }).click();
    const modal = page.getByRole('dialog');
    await modal.getByLabel('Vincular Insumo do Estoque (para Kardex)').selectOption(criados.ingredientId);
    await expect(modal.getByLabel('Nome do Corte / Processo')).toHaveValue(nomeBeneficiamento);
    await expect(modal.getByLabel('Categoria de Proteína')).toHaveValue('aves');
    await expect(modal.getByLabel('Meta Máx Perda (%)')).toHaveValue(String(DEFAULT_PROTEIN_LOSS_LIMITS.aves));
    await modal.getByLabel('Peso Bruto (kg)').fill(String(pesoBrutoKg));
    await modal.getByLabel('Pós-Degelo (opc.)').fill('19.5');
    await modal.getByLabel('Apara / Sebo (kg)').fill('1.5');
    await modal.getByLabel('Rejeito / Osso (kg)').fill('0.5');

    // Prévia em tela = calculateProteinYield.
    await expect(modal.getByText(`${ptNumber(rendimento.netWeightKg, 2)} kg`, { exact: true })).toBeVisible();
    await expect(modal.getByText(rendimento.actualCorrectionFactor.toFixed(2), { exact: true })).toBeVisible();
    await expect(modal.getByText('OK na Meta')).toBeVisible();
    await expect(modal.getByRole('checkbox')).toBeChecked();

    const respostas = ['protein_processing_logs', 'stock_movements', 'ingredients'].map((table) =>
      page.waitForResponse((response) => response.url().startsWith(`${labApiOrigin}/rest/v1/${table}`)
        && response.request().method() === 'POST', { timeout: 15_000 }));
    await modal.getByRole('button', { name: 'Salvar Beneficiamento' }).click();
    // O app grava por upsert (merge-duplicates). O Lab responde 200 quando atualiza uma linha existente
    // (o insumo) e 201 quando cria; qualquer um indica sucesso. O conteúdo é conferido no banco logo abaixo.
    for (const resposta of await Promise.all(respostas)) expect([200, 201]).toContain(resposta.status());
    expect(criados.logId, 'ID do beneficiamento criado').toMatch(/^prot-log-\d+$/);

    const api = await openLabApi();
    try {
      // Beneficiamento: peso líquido e FC real persistidos.
      const log = await api.get('/rest/v1/protein_processing_logs', {
        params: { select: '*', id: `eq.${criados.logId}` },
      });
      expect(log.status()).toBe(200);
      expect((await log.json())[0]).toMatchObject({
        ingredient_id: criados.ingredientId,
        item_name: nomeBeneficiamento,
        category: 'aves',
        supplier: fornecedor,
        lot_number: esperado.lotNumber,
        gross_weight_kg: pesoBrutoKg,
        thawed_weight_kg: 19.5,
        trim_loss_kg: 1.5,
        reject_loss_kg: 0.5,
        net_weight_kg: rendimento.netWeightKg,
        total_loss_kg: rendimento.totalLossKg,
        loss_percent: rendimento.lossPercent,
        actual_correction_factor: rendimento.actualCorrectionFactor,
        max_allowed_loss_percent: rendimento.maxAllowedLossPercent,
        status: rendimento.status,
      });

      // Kardex: movimentações e saldos do insumo.
      const kardex = await api.get('/rest/v1/stock_movements', {
        params: { select: '*', ingredient_id: `eq.${criados.ingredientId}`, order: 'created_at.asc' },
      });
      expect(kardex.status()).toBe(200);
      const movimentos = await kardex.json() as Array<Record<string, unknown>>;
      const saidas = movimentos.filter((m) => m.type === 'saida');
      expect(saidas, 'uma saída por beneficiamento com baixa').toHaveLength(1);
      expect(saidas[0]).toMatchObject({
        ingredient_name: produto,
        quantity: pesoBrutoKg,
        unit: 'kg',
        previous_stock: quantidadeNota,
        new_stock: quantidadeNota - pesoBrutoKg,
        reason: `Saída Açougue / Beneficiamento (${nomeBeneficiamento})`,
      });
      expect(String(saidas[0].user_name)).not.toBe('');

      // Auditoria da cadeia de saldos: cada movimento parte do saldo do anterior.
      for (const m of movimentos) {
        const delta = m.type === 'entrada' ? Number(m.quantity) : -Number(m.quantity);
        expect(Number(m.new_stock), `${m.id}: saldo novo = saldo anterior ± quantidade`)
          .toBeCloseTo(Number(m.previous_stock) + delta, 6);
      }
      movimentos.slice(1).forEach((m, i) => {
        expect(m.previous_stock, `${m.id}: parte do saldo final de ${movimentos[i].id}`).toBe(movimentos[i].new_stock);
      });
      if (!movimentos.some((m) => m.type === 'entrada')) {
        test.info().annotations.push({
          type: 'observação',
          description: 'A importação da NF-e não gerou movimento de entrada no Kardex; a auditoria parte do saldo da nota.',
        });
      }

      const insumo = await api.get('/rest/v1/ingredients', {
        params: { select: 'current_stock', id: `eq.${criados.ingredientId}` },
      });
      const [{ current_stock: saldoFinal }] = await insumo.json() as Array<{ current_stock: number }>;
      expect(saldoFinal, 'saldo do insumo = saldo novo do último movimento')
        .toBe(movimentos[movimentos.length - 1].new_stock);
      expect(saldoFinal).toBe(quantidadeNota - pesoBrutoKg);
    } finally {
      await api.dispose();
    }

    // Tela do Açougue: o registro aparece na lista.
    await expect(page.getByText(nomeBeneficiamento, { exact: true })).toBeVisible();

    // Tela do Kardex: movimento e saldos.
    await page.getByRole('button', { name: /^Kardex \(/ }).click();
    await page.getByPlaceholder('Buscar no Kardex...').fill(token);
    const movimento = page.locator('div.p-4').filter({ hasText: produto });
    await expect(movimento).toHaveCount(1);
    await expect(movimento).toContainText('SAIDA');
    await expect(movimento).toContainText(`Saída Açougue / Beneficiamento (${nomeBeneficiamento})`);
    await expect(movimento).toContainText(
      new RegExp(`Saldo:\\s*${ptNumber(quantidadeNota, 1)}\\s*->\\s*${ptNumber(quantidadeNota - pesoBrutoKg, 1)}\\s*kg`),
    );
  });

  test('a baixa do beneficiamento consome o lote de validade mais próxima (PVPS)', async () => {
    expect(criados.ingredientId, 'depende dos testes anteriores').not.toBe('');
    // Resultado esperado da regra real: o lote que vence primeiro é consumido primeiro.
    expect(baixaEsperada.consumedBatches.map((b) => [b.lotNumber, b.quantityConsumed])).toEqual([[loteProximo, 20]]);
    const saldoEsperado = quantidadeNota - pesoBrutoKg;

    // test.fail(): este caso registra um DEFEITO CONHECIDO do aplicativo.
    // Ao salvar o beneficiamento com baixa, handleAdjustStock (src/App.tsx) altera só current_stock
    // e o Kardex; os lotes (batches) não são consumidos pelo PVPS. Resultado: o lote de menor
    // validade continua com o saldo original, a soma dos lotes diverge de current_stock e a tela
    // Itens mostra o saldo antigo. Quando o defeito for corrigido, o teste passará de verdade,
    // o Playwright acusará "esperava falhar" e este test.fail() deve ser removido.
    test.fail(true, 'DEFEITO: a baixa do Açougue não consome os lotes (batches) pelo PVPS.');

    const api = await openLabApi();
    try {
      const response = await api.get('/rest/v1/ingredients', {
        params: { select: 'current_stock,batches', id: `eq.${criados.ingredientId}` },
      });
      const [row] = await response.json() as Array<{ current_stock: number; batches: Array<{ lotNumber: string; quantity: number }> }>;
      const saldoPorLote = Object.fromEntries(row.batches.map((b) => [b.lotNumber, b.quantity]));
      const esperadoPorLote = Object.fromEntries(baixaEsperada.updatedBatches.map((b) => [b.lotNumber, b.quantity]));
      expect.soft(saldoPorLote, 'saldo por lote gravado após a baixa (consumeStockPVPS)').toEqual(esperadoPorLote);
      expect.soft(row.batches.reduce((soma, b) => soma + b.quantity, 0), 'soma dos lotes = saldo do insumo')
        .toBe(row.current_stock);
    } finally {
      await api.dispose();
    }

    // Tela do almoxarifado: o saldo exibido deve acompanhar o Kardex.
    await page.getByRole('button', { name: /^Itens \(/ }).click();
    const linha = page.getByRole('row').filter({ hasText: produto });
    await expect.soft(linha, 'saldo exibido no almoxarifado após a baixa')
      .toContainText(new RegExp(`${ptNumber(saldoEsperado, 1)}\\s*kg`));
  });
});

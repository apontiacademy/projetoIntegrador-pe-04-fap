import { randomUUID } from 'node:crypto';
import { expect, test } from 'playwright/test';
import { isTemperatureCompliant, KITCHEN_EQUIPMENTS } from '../../../../src/components/kiosk/kioskUtils';
import { calculateProteinYield, consumeStockPVPS } from '../../../../src/domain/stockRules';
import type { StockBatch } from '../../../../src/types';
import { openLabApi } from '../lab-api';
import { loginPin, nav, protectLab, rows, withLabRecords } from './sprint3-lab';

const cold = KITCHEN_EQUIPMENTS.find(e => e.id === 'camara-fria-carnes')!;

for (const { temperature, compliant } of [{ temperature: 8, compliant: false }, { temperature: 4, compliant: true }]) {
  test(`Câmara Fria a ${temperature},0°C: ${compliant ? 'Conforme' : 'Não Conforme'}`, async ({ page, baseURL }, testInfo) => {
    expect(isTemperatureCompliant(cold.name, temperature, 'frio').compliant).toBe(compliant);
    let id = '';
    await withLabRecords(page, baseURL!, (table, row) => {
      if (table !== 'temperature_logs' || row.equipment !== cold.name || row.temperature !== temperature
          || typeof row.id !== 'string' || !/^temp-\d+$/.test(row.id) || (id && id !== row.id)) return false;
      id = row.id;
      return true;
    }, async api => {
      await loginPin(page, 'QA3_COOK_PIN', true);
      await page.getByRole('button', { name: 'Temperatura RDC' }).click();
      await page.getByRole('button', { name: /Câmara Fria 01/ }).click();
      await page.getByLabel('Turno da aferição térmica').selectOption('Almoço');
      await page.getByRole('spinbutton', { name: 'Temperatura em graus Celsius' }).fill(String(temperature));
      const label = compliant ? /^CONFORME RDC 216$/ : /^DESVIO CRÍTICO/;
      await expect(page.getByRole('paragraph').filter({ hasText: label }).first()).toBeVisible();
      await testInfo.attach(`Câmara Fria - ${temperature} graus`, { body: await page.screenshot(), contentType: 'image/png' });
      await page.getByRole('button', { name: 'Gravar Registro Sanitário' }).click();
      await expect(page.getByText(/Aferição salva:/)).toBeVisible();
      await expect.poll(() => id).not.toBe('');
      await expect.poll(() => rows(api, 'temperature_logs', { id: `eq.${id}`, select: 'equipment,temperature,equipment_type,is_compliant' }))
        .toEqual([{ equipment: cold.name, temperature, equipment_type: 'frio', is_compliant: compliant }]);
    });
  });
}

test('Hot Box recebido a 59°C registra nao_conforme', async ({ page, baseURL }, testInfo) => {
  const client = `QA3 S3 HOTBOX ${randomUUID()}`;
  let id = '';
  expect(isTemperatureCompliant('Balcão Térmico / Banho-Maria', 59, 'quente').compliant).toBe(false);
  await withLabRecords(page, baseURL!, (table, row) => {
    if (table !== 'hot_box_deliveries' || row.client_name !== client || typeof row.id !== 'string'
        || !/^hb-\d+$/.test(row.id) || (id && id !== row.id)) return false;
    id = row.id;
    return true;
  }, async api => {
    await loginPin(page, 'QA3_ADMIN_PIN');
    await nav(page, /Expedição Hot Box/);
    await page.getByRole('button', { name: 'Novo Despacho' }).click();
    await page.getByLabel('Cliente / Posto de Entrega').fill(client);
    await page.getByLabel('Temp. Saída (°C)').fill('70');
    await page.getByRole('button', { name: 'Lacrar & Expedir' }).click();
    const card = page.locator('div.rounded-2xl.border.space-y-4').filter({ has: page.getByRole('heading', { name: client }) });
    await expect(card.getByText('Em Trânsito', { exact: true })).toBeVisible();
    await expect.poll(() => id).not.toBe('');
    await expect.poll(() => rows(api, 'hot_box_deliveries', { id: `eq.${id}`, select: 'status' })).toEqual([{ status: 'em_transito' }]);
    await card.getByRole('button', { name: 'Aferir Temperatura de Recebimento' }).click();
    await page.getByLabel('Temperatura no Núcleo na Entrega (°C)').fill('59');
    await page.getByRole('button', { name: 'Confirmar Recebimento' }).click();
    await expect(card.getByText('Não Conforme', { exact: true })).toBeVisible();
    await testInfo.attach('Hot Box nao_conforme', { body: await card.screenshot(), contentType: 'image/png' });
    await expect.poll(() => rows(api, 'hot_box_deliveries', { id: `eq.${id}`, select: 'arrival_temp_celsius,status' }))
      .toEqual([{ arrival_temp_celsius: 59, status: 'nao_conforme' }]);
  });
});

test('Açougue sinaliza perda de 30% acima do limite de 15%', async ({ page, baseURL }, testInfo) => {
  const name = `QA3 S3 PERDA ${randomUUID()}`;
  const expected = calculateProteinYield({ grossWeightKg: 10, trimLossKg: 3, rejectLossKg: 0, maxAllowedLossPercent: 15, category: 'bovino' });
  expect(expected.status).toBe('acima_do_limite');
  let id = '';
  await withLabRecords(page, baseURL!, (table, row) => {
    if (table !== 'protein_processing_logs' || row.item_name !== name || row.ingredient_id != null
        || typeof row.id !== 'string' || !/^prot-log-\d+$/.test(row.id) || (id && id !== row.id)) return false;
    id = row.id;
    return true;
  }, async api => {
    await loginPin(page, 'QA3_STOCK_PIN');
    await nav(page, /Estoque & PVPS/);
    await page.getByRole('button', { name: /Aç[oó]ugue \/ Proteínas/ }).click();
    await page.getByRole('button', { name: 'Registrar Beneficiamento' }).click();
    const modal = page.getByRole('dialog');
    await modal.getByLabel('Vincular Insumo do Estoque (para Kardex)').selectOption('');
    await modal.getByLabel('Categoria de Proteína').selectOption('bovino');
    await modal.getByLabel('Nome do Corte / Processo').fill(name);
    await modal.getByLabel('Peso Bruto (kg)').fill('10');
    await modal.getByLabel('Apara / Sebo (kg)').fill('3');
    await modal.getByLabel('Rejeito / Osso (kg)').fill('0');
    await modal.getByLabel('Meta Máx Perda (%)').fill('15');
    await expect(modal.getByText('Acima do Limite', { exact: true })).toBeVisible();
    await testInfo.attach('Açougue acima do limite', { body: await modal.screenshot(), contentType: 'image/png' });
    await modal.getByRole('button', { name: 'Salvar Beneficiamento' }).click();
    await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect.poll(() => id).not.toBe('');
    await expect.poll(() => rows(api, 'protein_processing_logs', { id: `eq.${id}`, select: 'status,loss_percent,net_weight_kg' }))
      .toEqual([{ status: expected.status, loss_percent: 30, net_weight_kg: 7 }]);
  });
});

test('Auditoria Bloqueada remove edição de cardápio histórico', async ({ page, baseURL }, testInfo) => {
  const api = await openLabApi();
  try {
    const historical = await rows(api, 'daily_menu_plans', { select: 'date_str,unit_id', date_str: `lt.${new Date().toISOString().slice(0, 10)}`, order: 'date_str.desc', limit: '1' });
    expect(historical.length, 'Cardápio histórico no Lab').toBeGreaterThan(0);
    const date = String(historical[0].date_str);
    await protectLab(page, baseURL!);
    await loginPin(page, 'QA3_ADMIN_PIN');
    await nav(page, /Cardápio & Compras/);
    const unit = page.getByLabel('Selecionar unidade operacional');
    if (await unit.isVisible()) await unit.selectOption(String(historical[0].unit_id));
    await page.getByRole('button', { name: 'Dia', exact: true }).click();
    await page.getByLabel('Selecionar data').fill(date);
    const audit = page.getByRole('button', { name: /Auditoria:/ });
    if ((await audit.getAttribute('aria-pressed')) === 'true') await audit.click();
    const edit = page.getByRole('button', { name: 'Editar', exact: true });
    await expect(edit.first(), 'Edição permitida antes do bloqueio').toBeVisible();
    await audit.click();
    await expect(audit).toHaveText(/Auditoria: Bloqueada/);
    await expect(edit, 'Cardápio histórico não pode ser editado').toHaveCount(0);
    await testInfo.attach('Auditoria Bloqueada', { body: await page.screenshot(), contentType: 'image/png' });
    await audit.click();
    await expect(edit.first()).toBeVisible();
  } finally { await api.dispose(); }
});

test('PVPS baixa primeiro lote de validade mais próxima e mantém saldos coerentes', async ({ page, baseURL }) => {
  const id = `qa3-s3-${randomUUID()}`;
  const name = `FRANGO QA3 S3 ${id}`;
  const future = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  const batch = (suffix: string, quantity: number, days: number): StockBatch => ({
    id: `${id}-${suffix}`, ingredientId: id, lotNumber: `${suffix}-${id}`, brand: 'QA3 sintético', quantity,
    initialQuantity: quantity, unitCost: 10, expirationDate: future(days), receivedDate: future(0), supplier: 'QA3 Lab',
  });
  const batches = [batch('tardio', 30, 45), batch('proximo', 20, 15)];
  const expected = consumeStockPVPS(batches, 20);
  expect(expected.consumedBatches.map(b => b.batchId)).toEqual([batches[1].id]);
  await withLabRecords(page, baseURL!, (table, row) => {
    if (table === 'ingredients') return row.id === id && row.name === name;
    if (table === 'stock_movements') return row.ingredient_id === id && typeof row.id === 'string' && /^mov-\d+-[a-z0-9]+$/.test(row.id);
    return table === 'protein_processing_logs' && row.ingredient_id === id && row.item_name === name
      && typeof row.id === 'string' && /^prot-log-\d+$/.test(row.id);
  }, async (api, track) => {
    expect(await track('ingredients', id)).toBe(true);
    const created = await api.post('/rest/v1/ingredients', { data: {
      id, name, unit_id: 'unit-industrial', category: 'carnes', item_type: 'alimento', unit: 'kg',
      current_stock: 50, min_stock: 1, unit_cost: 10, supplier: 'QA3 Lab', status: 'normal', batches,
    } });
    expect(created.ok(), 'Criar insumo sintético').toBe(true);
    await loginPin(page, 'QA3_STOCK_PIN');
    await nav(page, /Estoque & PVPS/);
    await page.getByRole('button', { name: /Aç[oó]ugue \/ Proteínas/ }).click();
    await page.getByRole('button', { name: 'Registrar Beneficiamento' }).click();
    const modal = page.getByRole('dialog');
    await modal.getByLabel('Vincular Insumo do Estoque (para Kardex)').selectOption(id);
    await modal.getByLabel('Nome do Corte / Processo').fill(name);
    await modal.getByLabel('Peso Bruto (kg)').fill('20');
    await modal.getByLabel('Apara / Sebo (kg)').fill('1');
    await modal.getByLabel('Rejeito / Osso (kg)').fill('0');
    await expect(modal.getByRole('checkbox')).toBeChecked();
    await modal.getByRole('button', { name: 'Salvar Beneficiamento' }).click();
    await expect.poll(async () => (await rows(api, 'ingredients', { id: `eq.${id}`, select: 'current_stock' }))[0]?.current_stock).toBe(30);
    await expect.poll(async () => (await rows(api, 'stock_movements', { ingredient_id: `eq.${id}`, select: 'quantity' })).length).toBeGreaterThan(0);
    const saved = (await rows(api, 'ingredients', { id: `eq.${id}`, select: 'current_stock,batches' }))[0];
    const actualBatches = saved.batches as StockBatch[];
    expect.soft(Object.fromEntries(actualBatches.map(b => [b.id, b.quantity])), 'PVPS: saldos por lote')
      .toEqual(Object.fromEntries(expected.updatedBatches.map(b => [b.id, b.quantity])));
    expect.soft(actualBatches.reduce((sum, b) => sum + b.quantity, 0), 'Soma dos lotes deve igualar current_stock').toBe(saved.current_stock);
  });
});

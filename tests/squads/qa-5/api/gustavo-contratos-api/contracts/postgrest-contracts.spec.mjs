
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApiClient } from '../helpers/api-client.mjs';

const tables = [
  'kitchen_units',
  'ingredients',
  'technical_sheets',
  'daily_menu_plans',
  'waste_records',
  'hot_box_deliveries',
  'proposal_quotes',
  'tenant_configs',
  'app_users',
  'temperature_logs',
  'stock_movements',
  'kds_dish_status',
  'system_heartbeat',
  'protein_processing_logs',
  'stock_requisitions',
];

let api;

before(async () => {
  api = await createApiClient();
});

after(async () => {
  await api?.dispose();
});

for (const table of tables) {
  test(`GET /${table} - valida contrato PostgREST`, async () => {
    const response = await api.get(
      `${table}?select=*&limit=1`
    );

    const body = await response.text();

    assert.equal(
      response.status(),
      200,
      `Tabela ${table}: HTTP ${response.status()} - ${body}`
    );

    const data = JSON.parse(body);

    assert.ok(
      Array.isArray(data),
      `A resposta de ${table} deveria ser uma lista JSON.`
    );
  });
}

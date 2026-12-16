import { test, expect } from 'playwright/test';
import { LAB_SUPABASE_URL, fetchLabTable } from '../helpers/auth';

const EXPECTED_SCHEMAS: Record<string, string[]> = {
  kitchen_units: ['id', 'name', 'code', 'type', 'address', 'manager_name', 'contact_email', 'status'],
  ingredients: ['id', 'name', 'category', 'unit', 'current_stock', 'min_stock', 'unit_cost', 'supplier'],
  technical_sheets: [
    'id',
    'title',
    'category',
    'yield_portions',
    'portion_size_grams',
    'preparation_time_min',
    'cooking_factor',
    'ingredients',
  ],
  daily_menu_plans: ['id', 'date_str', 'day_of_week', 'shift', 'planned_pax', 'price_per_pax_contracted'],
};

const MARCOS_KDS_SCHEMAS: Record<string, string[]> = {
  temperature_logs: ['id', 'equipment', 'temperature', 'is_compliant'],
  kds_dish_status: ['id', 'recipe_id', 'status'],
  system_heartbeat: ['id', 'environment', 'last_ping_at', 'source'],
};

test.describe('QA-2 Andre - API Supabase (kitchen_units, ingredients, technical_sheets, daily_menu_plans)', () => {
  test('deve recusar requisição sem apikey e Authorization', async ({ request }) => {
    const response = await request.get(`${LAB_SUPABASE_URL}/rest/v1/kitchen_units?select=id&limit=1`);

    expect(response.status()).toBe(401);
  });

  for (const [table, requiredColumns] of Object.entries(EXPECTED_SCHEMAS)) {
    test(`deve validar status, headers e schema da tabela ${table}`, async ({ request }) => {
      const { response } = await fetchLabTable(request, table, 'count=exact');

      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(response.headers()['content-range']).toMatch(/\/\d+$/);

      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);

      if (body.length > 0) {
        const sample = body[0];
        for (const col of requiredColumns) {
          expect(sample).toHaveProperty(col);
        }
      }
    });
  }
});

const RODRIGO_EXPECTED_SCHEMAS: Record<string, string[]> = {
  waste_records: [
    'id',
    'unit_id',
    'timestamp',
    'period',
    'operation_type',
    'unit_name',
    'category',
    'item_or_recipe_name',
    'weight_kg',
    'gastronorm_count',
    'weight_per_gastronorm_kg',
    'food_group',
    'estimated_cost_per_kg',
    'total_loss_brl',
    'reason',
    'reported_by', 
  ],
  protein_processing_logs: [
    'id',
    'unit_id',
    'unit_name',
    'date_str',
    'month_ref',
    'category',
    'item_name',
    'gross_weight_kg',
    'trim_loss_kg',
    'reject_loss_kg',
    'net_weight_kg',
    'total_loss_kg',
    'loss_percent',
    'actual_correction_factor',
    'max_allowed_loss_percent',
    'status',
    'operator_name',
  ],  
};

test.describe('QA-2 Rodrigo - API Supabase (waste_Records, protein_processing_logs)', () => {
  for (const [table, requiredColumns] of Object.entries(RODRIGO_EXPECTED_SCHEMAS)) {
    test(`deve validar status, headers e schema da tabela ${table}`, async ({ request }) => {
      const preferHeader = 'return=representation';
      const { response, headers } = await fetchLabTable(request, table, preferHeader);
      expect(headers.apikey).toBeTruthy();
      expect(headers.Authorization).toMatch(/^Bearer\s+.+/);
      expect(headers.Prefer).toBe(preferHeader);

      expect(response.status()).toBeGreaterThanOrEqual(200);
      expect(response.status()).toBeLessThan(300);

      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);

      if (body.length > 0) {
        const sample = body[0];
        for (const col of requiredColumns) {
          expect(sample).toHaveProperty(col);
        }
      }
    });
  }
});

test.describe('QA-2 Marcos - API Supabase (temperature_logs, kds_dish_status, system_heartbeat)', () => {
  for (const [table, requiredColumns] of Object.entries(MARCOS_KDS_SCHEMAS)) {
    test(`deve validar status, headers e schema da tabela ${table}`, async ({ request }) => {
      const { response } = await fetchLabTable(request, table, 'count=exact');

      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toContain('application/json');
      expect(response.headers()['content-range']).toMatch(/\/\d+$/);

      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);

      if (body.length > 0) {
        const sample = body[0];
        for (const col of requiredColumns) {
          expect(sample).toHaveProperty(col);
        }
      }
    });
  }
});

const RANIELLE_SCHEMAS: Record<string, string[]> = {
  hot_box_deliveries: ['id'],
  proposal_quotes: ['id'],
  tenant_configs: ['id'],
  app_users: ['id'],
};

test.describe('QA-2 Ranielle - API Supabase (hot_box_deliveries, proposal_quotes, tenant_configs, app_users)', () => {
  for (const [table, requiredColumns] of Object.entries(RANIELLE_SCHEMAS)) {
    test(`deve validar status, headers e schema da tabela ${table}`, async ({ request }) => {
      const preferHeader = 'return=representation';
      const { response, headers } = await fetchLabTable(request, table, preferHeader);

      expect(headers.apikey).toBeTruthy();
      expect(headers.Authorization).toMatch(/^Bearer\s+.+/);
      expect(headers.Prefer).toBe(preferHeader);

      expect(response.status()).toBeGreaterThanOrEqual(200);
      expect(response.status()).toBeLessThan(300);
      expect(response.headers()['content-type']).toContain('application/json');

      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);

      if (body.length > 0) {
        const sample = body[0];
        for (const col of requiredColumns) {
          expect(sample).toHaveProperty(col);
        }
      }
    });
  }
});

import { expect, test } from 'playwright/test';
import { request, type APIRequestContext } from 'playwright';

type TableContract = {
  columns: string[];
  numeric?: string[];
  booleans?: string[];
  arrays?: string[];
  objects?: string[];
};

const contracts: Record<string, TableContract> = {
  kitchen_units: {
    columns: [
      'id', 'name', 'code', 'type', 'address', 'manager_name', 'contact_email',
      'average_pax_per_day', 'contract_price_per_pax', 'status', 'created_at',
    ],
    numeric: ['average_pax_per_day', 'contract_price_per_pax'],
  },
  ingredients: {
    columns: [
      'id', 'unit_id', 'name', 'item_type', 'category', 'unit', 'current_stock',
      'min_stock', 'unit_cost', 'supplier', 'brand', 'barcode', 'lot_number',
      'expiration_date', 'status', 'allergens', 'location', 'batches', 'updated_at',
    ],
    numeric: ['current_stock', 'min_stock', 'unit_cost'],
    arrays: ['allergens', 'batches'],
  },
  technical_sheets: {
    columns: [
      'id', 'title', 'category', 'target_audience', 'dietary_tags', 'yield_portions',
      'portion_size_grams', 'preparation_time_min', 'preparation_method', 'cooking_factor',
      'ingredients', 'total_cost', 'cost_per_portion', 'suggested_selling_price',
      'margin_percent', 'allergens_summary', 'allergens', 'created_at',
    ],
    numeric: [
      'yield_portions', 'portion_size_grams', 'preparation_time_min', 'cooking_factor',
      'total_cost', 'cost_per_portion', 'suggested_selling_price', 'margin_percent',
    ],
    arrays: ['target_audience', 'dietary_tags', 'ingredients', 'allergens_summary', 'allergens'],
  },
  daily_menu_plans: {
    columns: [
      'id', 'unit_id', 'date_str', 'day_of_week', 'shift', 'planned_pax',
      'price_per_pax_contracted', 'principais_ids', 'guarnicoes_ids', 'bases_ids',
      'saladas_ids', 'molhos_ids', 'sobremesas_ids', 'bebidas_ids', 'dietas_ids',
      'notes', 'updated_at',
    ],
    numeric: ['planned_pax', 'price_per_pax_contracted'],
    arrays: [
      'principais_ids', 'guarnicoes_ids', 'bases_ids', 'saladas_ids',
      'molhos_ids', 'sobremesas_ids', 'bebidas_ids', 'dietas_ids',
    ],
  },
  waste_records: {
    columns: [
      'id', 'unit_id', 'timestamp', 'period', 'operation_type', 'unit_name', 'category',
      'item_or_recipe_name', 'weight_kg', 'gastronorm_count', 'weight_per_gastronorm_kg',
      'food_group', 'estimated_cost_per_kg', 'total_loss_brl', 'reason', 'reported_by',
      'action_taken', 'created_at',
    ],
    numeric: [
      'weight_kg', 'gastronorm_count', 'weight_per_gastronorm_kg',
      'estimated_cost_per_kg', 'total_loss_brl',
    ],
  },
  hot_box_deliveries: {
    columns: [
      'id', 'unit_id', 'client_name', 'vehicle_plate', 'driver_name', 'departure_time',
      'arrival_time_estimated', 'dispatch_temp_celsius', 'arrival_temp_celsius', 'status',
      'boxes_count', 'seal_number', 'pax_count', 'updated_at',
    ],
    numeric: [
      'dispatch_temp_celsius', 'arrival_temp_celsius', 'boxes_count', 'pax_count',
    ],
  },
  proposal_quotes: {
    columns: [
      'id', 'unit_id', 'client_name', 'event_type', 'event_date', 'pax',
      'raw_food_cost', 'disposables_cost', 'staff_cost', 'logistics_cost',
      'target_margin_percent', 'final_price_per_pax', 'total_proposal_value',
      'status', 'items_included', 'created_at',
    ],
    numeric: [
      'pax', 'raw_food_cost', 'disposables_cost', 'staff_cost', 'logistics_cost',
      'target_margin_percent', 'final_price_per_pax', 'total_proposal_value',
    ],
    arrays: ['items_included'],
  },
  tenant_configs: {
    columns: [
      'id', 'company_name', 'trading_name', 'cnpj', 'primary_color', 'active_plan',
      'enabled_modules', 'updated_at',
    ],
    objects: ['enabled_modules'],
  },
  app_users: {
    columns: ['id', 'email', 'full_name', 'role', 'unit_id', 'created_at', 'updated_at'],
  },
  temperature_logs: {
    columns: [
      'id', 'unit_id', 'equipment', 'equipment_type', 'temperature', 'is_compliant',
      'time_str', 'shift', 'recorded_at',
    ],
    numeric: ['temperature'],
    booleans: ['is_compliant'],
  },
  stock_movements: {
    columns: [
      'id', 'ingredient_id', 'ingredient_name', 'batch_id', 'lot_number', 'brand',
      'type', 'quantity', 'unit', 'unit_cost', 'total_cost', 'previous_stock',
      'new_stock', 'reason', 'document_number', 'timestamp', 'user_name', 'created_at',
    ],
    numeric: ['quantity', 'unit_cost', 'total_cost', 'previous_stock', 'new_stock'],
  },
  kds_dish_status: {
    columns: [
      'id', 'unit_id', 'date_str', 'shift', 'recipe_id', 'status', 'started_at',
      'completed_at', 'updated_at',
    ],
  },
  system_heartbeat: {
    columns: ['id', 'environment', 'last_ping_at', 'source'],
  },
  protein_processing_logs: {
    columns: [
      'id', 'unit_id', 'unit_name', 'date_str', 'month_ref', 'category', 'ingredient_id',
      'item_name', 'supplier', 'lot_number', 'gross_weight_kg', 'thawed_weight_kg',
      'trim_loss_kg', 'reject_loss_kg', 'net_weight_kg', 'total_loss_kg', 'loss_percent',
      'actual_correction_factor', 'max_allowed_loss_percent', 'status', 'operator_name',
      'notes', 'created_at',
    ],
    numeric: [
      'gross_weight_kg', 'thawed_weight_kg', 'trim_loss_kg', 'reject_loss_kg',
      'net_weight_kg', 'total_loss_kg', 'loss_percent', 'actual_correction_factor',
      'max_allowed_loss_percent',
    ],
  },
  stock_requisitions: {
    columns: [
      'id', 'code', 'kind', 'status', 'source_unit_id', 'source_unit_name',
      'target_unit_id', 'target_unit_name', 'target_date_str', 'menu_plan_id',
      'requested_by', 'approved_by', 'separated_at', 'returned_at', 'notes', 'items',
      'total_estimated_cost', 'created_at',
    ],
    numeric: ['total_estimated_cost'],
    arrays: ['items'],
  },
};

let api: APIRequestContext | undefined;

test.describe('Contratos Supabase PostgREST v0.4.0 — HML', () => {
  test.beforeAll(async () => {
    const supabaseUrl = process.env.SUPABASE_HML_URL;
    const anonKey = process.env.SUPABASE_HML_ANON_KEY;
    if (!supabaseUrl || !anonKey) {
      throw new Error('Defina SUPABASE_HML_URL e SUPABASE_HML_ANON_KEY no ambiente QA-5.');
    }

    const parsedSupabaseUrl = new URL(supabaseUrl);
    if (
      parsedSupabaseUrl.protocol !== 'https:' ||
      parsedSupabaseUrl.hostname !== 'jwieztnmxcylgpphpqeo.supabase.co'
    ) {
      throw new Error('Os contratos QA-5 devem apontar exclusivamente para o Supabase HML.');
    }

    api = await request.newContext({
      baseURL: new URL('/rest/v1/', supabaseUrl).toString(),
      extraHTTPHeaders: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Accept: 'application/json',
        Prefer: 'count=exact',
      },
    });
  });

  for (const [table, contract] of Object.entries(contracts)) {
    test(`GET /${table} respeita headers, status e schema`, async () => {
      if (!api) throw new Error('Contexto da API não inicializado.');
      const projection = contract.columns.join(',');
      const response = await api.get(`${table}?select=${projection}&limit=1`);
      const body = await response.text();

      expect([200, 206], body).toContain(response.status()); // 206: paginação (limit=1 + count=exact)
      expect(response.headers()['content-type']).toContain('application/json');
      const contentRange = response.headers()['content-range'];
      expect(contentRange).toBeTruthy();
      expect(contentRange).toMatch(/\/\d+$/);

      const rows: unknown = JSON.parse(body);
      expect(Array.isArray(rows), `/${table} deve retornar uma lista`).toBe(true);

      if (!Array.isArray(rows) || rows.length === 0) return;

      const row: unknown = rows[0];
      expect(typeof row).toBe('object');
      expect(row).not.toBeNull();
      if (typeof row !== 'object' || row === null) return;
      const values = row as Record<string, unknown>;

      expect(Object.keys(values).sort()).toEqual([...contract.columns].sort());
      for (const column of contract.numeric ?? []) {
        if (values[column] !== null) expect(typeof values[column], `${table}.${column}`).toBe('number');
      }
      for (const column of contract.booleans ?? []) {
        if (values[column] !== null) expect(typeof values[column], `${table}.${column}`).toBe('boolean');
      }
      for (const column of contract.arrays ?? []) {
        if (values[column] !== null) expect(Array.isArray(values[column]), `${table}.${column}`).toBe(true);
      }
      for (const column of contract.objects ?? []) {
        if (values[column] !== null) {
          expect(typeof values[column], `${table}.${column}`).toBe('object');
          expect(Array.isArray(values[column]), `${table}.${column} não deve ser array`).toBe(false);
        }
      }

      const nonTextColumns = new Set([
        ...(contract.numeric ?? []),
        ...(contract.booleans ?? []),
        ...(contract.arrays ?? []),
        ...(contract.objects ?? []),
      ]);
      for (const column of contract.columns) {
        if (!nonTextColumns.has(column) && values[column] !== null) {
          expect(typeof values[column], `${table}.${column}`).toBe('string');
        }
      }
    });
  }

  test('POST /system_heartbeat faz upsert com Prefer merge-duplicates no HML', async () => {
    if (!api) throw new Error('Contexto da API não inicializado.');
    const response = await api.post('system_heartbeat?on_conflict=id', {
      data: {
        id: 'qa-5-api-contracts',
        environment: 'hml',
        last_ping_at: new Date().toISOString(),
        source: 'qa-5-contract-tests',
      },
      headers: {
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
    });
    const body = await response.text();

    expect([200, 201], body).toContain(response.status());
    expect(response.headers()['content-type']).toContain('application/json');
    const rows: unknown = JSON.parse(body);
    expect(Array.isArray(rows)).toBe(true);
    if (!Array.isArray(rows)) return;
    expect(rows).toHaveLength(1);
    if (rows.length === 0) return;
    expect(rows[0]).toMatchObject({
      id: 'qa-5-api-contracts',
      environment: 'hml',
      source: 'qa-5-contract-tests',
    });
  });

  test.afterAll(async () => {
    await api?.dispose();
  });
});

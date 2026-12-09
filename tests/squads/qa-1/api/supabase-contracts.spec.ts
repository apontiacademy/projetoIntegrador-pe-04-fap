
import { test, expect } from '@playwright/test';
import process from 'node:process';

// Carrega as credenciais do arquivo .env.local
try {
  process.loadEnvFile('.env.local');
} catch {
  // O teste de credenciais verificará se as variáveis existem.
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const tabelas = {
  kitchen_units: [
    'id', 'name', 'code', 'type', 'address', 'manager_name',
    'contact_email', 'average_pax_per_day', 'contract_price_per_pax',
    'status', 'created_at'
  ],
  ingredients: [
    'id', 'unit_id', 'name', 'item_type', 'category', 'unit',
    'current_stock', 'min_stock', 'unit_cost', 'supplier', 'brand',
    'barcode', 'lot_number', 'expiration_date', 'status',
    'allergens', 'location', 'batches', 'updated_at'
  ],
  technical_sheets: [
    'id', 'title', 'category', 'target_audience', 'dietary_tags',
    'yield_portions', 'portion_size_grams', 'preparation_time_min',
    'preparation_method', 'cooking_factor', 'ingredients',
    'total_cost', 'cost_per_portion', 'suggested_selling_price',
    'margin_percent', 'allergens_summary', 'allergens', 'created_at'
  ],
  daily_menu_plans: [
    'id', 'unit_id', 'date_str', 'day_of_week', 'shift', 'planned_pax',
    'price_per_pax_contracted', 'principais_ids', 'guarnicoes_ids',
    'bases_ids', 'saladas_ids', 'molhos_ids', 'sobremesas_ids',
    'bebidas_ids', 'dietas_ids', 'notes', 'updated_at'
  ],
  waste_records: [
    'id', 'unit_id', 'timestamp', 'period', 'operation_type',
    'unit_name', 'category', 'item_or_recipe_name', 'weight_kg',
    'gastronorm_count', 'weight_per_gastronorm_kg', 'food_group',
    'estimated_cost_per_kg', 'total_loss_brl', 'reason',
    'reported_by', 'action_taken', 'created_at'
  ],
  hot_box_deliveries: [
    'id', 'unit_id', 'client_name', 'vehicle_plate', 'driver_name',
    'departure_time', 'arrival_time_estimated', 'dispatch_temp_celsius',
    'arrival_temp_celsius', 'status', 'boxes_count', 'seal_number',
    'pax_count', 'updated_at'
  ],
  proposal_quotes: [
    'id', 'unit_id', 'client_name', 'event_type', 'event_date', 'pax',
    'raw_food_cost', 'disposables_cost', 'staff_cost', 'logistics_cost',
    'target_margin_percent', 'final_price_per_pax',
    'total_proposal_value', 'status', 'items_included', 'created_at'
  ],
  tenant_configs: [
    'id', 'company_name', 'trading_name', 'cnpj', 'primary_color',
    'active_plan', 'enabled_modules', 'updated_at'
  ],
  app_users: [
    'id', 'email', 'full_name', 'role', 'unit_id', 'pin',
    'password_hash', 'created_at', 'updated_at'
  ],
  temperature_logs: [
    'id', 'unit_id', 'equipment', 'equipment_type', 'temperature',
    'is_compliant', 'time_str', 'shift', 'recorded_at'
  ],
  stock_movements: [
    'id', 'ingredient_id', 'ingredient_name', 'batch_id', 'lot_number',
    'brand', 'type', 'quantity', 'unit', 'unit_cost', 'total_cost',
    'previous_stock', 'new_stock', 'reason', 'document_number',
    'timestamp', 'user_name', 'created_at'
  ],
  kds_dish_status: [
    'id', 'unit_id', 'date_str', 'shift', 'recipe_id', 'status',
    'started_at', 'completed_at', 'updated_at'
  ],
  system_heartbeat: [
    'id', 'environment', 'last_ping_at', 'source'
  ],
  protein_processing_logs: [
    'id', 'unit_id', 'unit_name', 'date_str', 'month_ref', 'category',
    'ingredient_id', 'item_name', 'supplier', 'lot_number',
    'gross_weight_kg', 'thawed_weight_kg', 'trim_loss_kg',
    'reject_loss_kg', 'net_weight_kg', 'total_loss_kg', 'loss_percent',
    'actual_correction_factor', 'max_allowed_loss_percent', 'status',
    'operator_name', 'notes', 'created_at'
  ],
  stock_requisitions: [
    'id', 'code', 'kind', 'status', 'source_unit_id',
    'source_unit_name', 'target_unit_id', 'target_unit_name',
    'target_date_str', 'menu_plan_id', 'requested_by', 'approved_by',
    'separated_at', 'returned_at', 'notes', 'items',
    'total_estimated_cost', 'created_at'
  ]
};

const urlSupabase = SUPABASE_URL?.replace(/\/$/, '');

const headersSupabase = {
  apikey: SUPABASE_KEY ?? '',
  Authorization: `Bearer ${SUPABASE_KEY ?? ''}`
};

test.describe('QA-1 - Contrato das 15 tabelas operacionais', () => {
  test('deve possuir as 15 tabelas previstas', () => {
    expect(Object.keys(tabelas)).toHaveLength(15);
  });

  test('deve possuir as credenciais do Supabase configuradas', () => {
    expect(SUPABASE_URL).toBeTruthy();
    expect(SUPABASE_KEY).toBeTruthy();
  });

  test.describe('Consultas das tabelas no Supabase', () => {
    test.beforeEach(() => {
      test.skip(
        !SUPABASE_URL || !SUPABASE_KEY,
        'Configure as credenciais no arquivo .env.local'
      );
    });

    for (const [nomeTabela, campos] of Object.entries(tabelas)) {
  test(`deve verificar os campos da tabela ${nomeTabela}`, async ({ request }) => {
    expect(campos.length).toBeGreaterThan(0);
    expect(campos).toContain('id');
    expect(new Set(campos).size).toBe(campos.length);

    const resposta = await request.get(
      `${urlSupabase}/rest/v1/${nomeTabela}`,
      {
        params: {
          select: campos.join(','),
          limit: '1'
        },
        headers: headersSupabase
      }
    );

    const erro = resposta.ok() ? '' : await resposta.text();

    expect(
      resposta.status(),
      `Erro na tabela ${nomeTabela}: ${erro}`
    ).toBe(200);

    const dados = await resposta.json();

    expect(Array.isArray(dados)).toBe(true);

    if (dados.length > 0) {
      const registro = dados[0];

      for (const campo of campos) {
        expect(registro).toHaveProperty(campo);
      }

      for (const valor of Object.values(registro)) {
        expect(
          valor === null ||
          ['string', 'number', 'boolean', 'object'].includes(typeof valor)
        ).toBe(true);
      }
    }
  });
}

    test('deve validar os dados de desperdício com Cubas', async ({ request }) => {
      const resposta = await request.get(
        `${urlSupabase}/rest/v1/waste_records`,
        {
          params: {
            select: 'weight_kg,gastronorm_count,weight_per_gastronorm_kg,food_group,total_loss_brl',
            gastronorm_count: 'not.is.null',
            limit: '1'
          },
          headers: headersSupabase
        }
      );

      const erro = resposta.ok() ? '' : await resposta.text();

      expect(resposta.status(), erro).toBe(200);

      const dados = await resposta.json();

      expect(dados.length).toBeGreaterThan(0);

      const registro = dados[0];

      expect(typeof registro.weight_kg).toBe('number');
      expect(typeof registro.gastronorm_count).toBe('number');
      expect(typeof registro.weight_per_gastronorm_kg).toBe('number');
      expect(typeof registro.food_group).toBe('string');
      expect(typeof registro.total_loss_brl).toBe('number');
    });
     });

    // testar validacao do status code, headers e respostas (feito por debora)
      test('deve consultar uma tabela do Supabase HML e validar os dados', async ({ request }) => {
      const headers = {
        ...headersSupabase,
        Prefer: 'count=exact'
      };

      expect(urlSupabase).toBe('https://jwieztnmxcylgpphpqeo.supabase.co');
        // garante que os testes estão apontando para HML
      const response = await request.get(
        `${urlSupabase}/rest/v1/temperature_logs?select=*&limit=1`,
        { headers }
      );
      // validação do status
      expect([200, 206]).toContain(response.status());
      // validação dos headers 
      expect(response.headers()['content-type']).toContain('application/json');
      // validação do content-range (se existir)
      expect(response.headers()['content-range']).toBeDefined();

      // validação da estrutura do response
      const body = await response.json();

      // validação se o body é um array
      expect(Array.isArray(body)).toBe(true);

      if (body.length > 0) {
        const registro = body[0];

        expect(typeof registro).toBe('object');
        expect(registro).not.toBeNull();

        // validação dos tipos dos campos, caso exista algum registro

        for (const [campo, valor] of Object.entries(registro)) {
          expect(campo).toBeTruthy();

          expect(
            valor === null ||
            ['string', 'number', 'boolean'].includes(typeof valor)
          ).toBe(true);
        }
      }
    });
    
       test('deve configurar corretamente os headers da requisição', () => {
      const headers = {
        ...headersSupabase,
        Prefer: 'count=exact'
      };

      expect(headers.apikey).toBe(SUPABASE_KEY);
      expect(headers.Authorization).toBe(`Bearer ${SUPABASE_KEY}`);
      expect(headers.Prefer).toBe('count=exact');
    });

    test('deve rejeitar uma chave de autenticação inválida', async ({ request }) => {
      const response = await request.get(
        `${urlSupabase}/rest/v1/temperature_logs?select=*&limit=1`,
        {
          headers: {
            apikey: 'chave-invalida',
            Authorization: 'Bearer chave-invalida'
          }
        }
      );

      // validação da rejeição da autenticação
      expect([401, 403]).toContain(response.status());
    });
  });



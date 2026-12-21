import { describe, it, expect, beforeAll } from 'vitest';
import { loadEnv } from 'vite';

const env = loadEnv('test', process.cwd(), '');

const SUPABASE_URL = (
  process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL || ''
).replace(/\/+$/, '');

const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '';

const headers = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  Prefer: 'count=exact',
  Accept: 'application/json',
};

const remainingTableContracts = [
  {
    table: 'stock_movements',
    columns: [
      'id',
      'ingredient_id',
      'ingredient_name',
      'batch_id',
      'lot_number',
      'brand',
      'type',
      'quantity',
      'unit',
      'unit_cost',
      'total_cost',
      'previous_stock',
      'new_stock',
      'reason',
      'document_number',
      'timestamp',
      'user_name',
      'created_at',
    ],
  },
  {
    table: 'kds_dish_status',
    columns: [
      'id',
      'unit_id',
      'date_str',
      'shift',
      'recipe_id',
      'status',
      'started_at',
      'completed_at',
      'updated_at',
    ],
  },
  {
    table: 'system_heartbeat',
    columns: ['id', 'environment', 'last_ping_at', 'source'],
  },
  {
    table: 'protein_processing_logs',
    columns: [
      'id',
      'unit_id',
      'unit_name',
      'date_str',
      'month_ref',
      'category',
      'ingredient_id',
      'item_name',
      'supplier',
      'lot_number',
      'gross_weight_kg',
      'thawed_weight_kg',
      'trim_loss_kg',
      'reject_loss_kg',
      'net_weight_kg',
      'total_loss_kg',
      'loss_percent',
      'actual_correction_factor',
      'max_allowed_loss_percent',
      'status',
      'operator_name',
      'notes',
      'created_at',
    ],
  },
  {
    table: 'stock_requisitions',
    columns: [
      'id',
      'code',
      'kind',
      'status',
      'source_unit_id',
      'source_unit_name',
      'target_unit_id',
      'target_unit_name',
      'target_date_str',
      'menu_plan_id',
      'requested_by',
      'approved_by',
      'separated_at',
      'returned_at',
      'notes',
      'items',
      'total_estimated_cost',
      'created_at',
    ],
  },
];

const ALL_15_TABLES = [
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

describe('QA-4 - Contratos API PostgREST (5 Tabelas Restantes v0.4.0)', () => {
  beforeAll(() => {
    expect(SUPABASE_URL, 'Configure VITE_SUPABASE_URL no arquivo .env.local.').not.toBe('');
    expect(SUPABASE_ANON_KEY, 'Configure VITE_SUPABASE_ANON_KEY no arquivo .env.local.').not.toBe('');
  });

  for (const contract of remainingTableContracts) {
    it(`deve validar o contrato da tabela ${contract.table}`, async () => {
      const columns = contract.columns.join(',');
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/${contract.table}?select=${columns}&limit=1`,
        { headers },
      );

      expect([200, 206]).toContain(response.status);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(response.headers.get('content-range')).toBeTruthy();

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        for (const column of contract.columns) {
          expect(data[0]).toHaveProperty(column);
        }
      }
    });
  }
});

describe('QA-4 - Integração API PostgREST (Relacionamentos, Domínio e 15 Tabelas)', () => {
  it('deve integrar kds_dish_status e stock_requisitions com kitchen_units via Foreign Key', async () => {
    const kdsRes = await fetch(
      `${SUPABASE_URL}/rest/v1/kds_dish_status?select=id,status,shift,kitchen_units(id,name,code)&order=updated_at.desc&limit=5`,
      { headers },
    );
    expect([200, 206]).toContain(kdsRes.status);
    const kdsData = await kdsRes.json();
    expect(Array.isArray(kdsData)).toBe(true);

    const reqRes = await fetch(
      `${SUPABASE_URL}/rest/v1/stock_requisitions?select=id,code,kind,status,kitchen_units!stock_requisitions_source_unit_id_fkey(id,name,code)&order=created_at.desc&limit=5`,
      { headers },
    );
    expect([200, 206]).toContain(reqRes.status);
    const reqData = await reqRes.json();
    expect(Array.isArray(reqData)).toBe(true);
  });

  it('deve validar regras de domínio e tipos de dados em stock_movements, protein_processing_logs e stock_requisitions', async () => {
    const movRes = await fetch(
      `${SUPABASE_URL}/rest/v1/stock_movements?select=id,type,quantity,previous_stock,new_stock&limit=5`,
      { headers },
    );
    expect([200, 206]).toContain(movRes.status);
    const movements = await movRes.json();
    for (const item of movements) {
      expect(['entrada', 'saida', 'perda', 'ajuste']).toContain(item.type);
      expect(Number.isNaN(Number(item.quantity))).toBe(false);
      expect(Number.isNaN(Number(item.new_stock))).toBe(false);
    }

    const protRes = await fetch(
      `${SUPABASE_URL}/rest/v1/protein_processing_logs?select=id,category,status,gross_weight_kg,net_weight_kg,actual_correction_factor&limit=5`,
      { headers },
    );
    expect([200, 206]).toContain(protRes.status);
    const proteins = await protRes.json();
    for (const row of proteins) {
      expect(['bovino', 'aves', 'suino', 'peixe', 'embutidos', 'miudos']).toContain(row.category);
      expect(['dentro_da_meta', 'acima_do_limite']).toContain(row.status);
      expect(Number(row.gross_weight_kg)).toBeGreaterThanOrEqual(0);
    }

    const reqRes = await fetch(
      `${SUPABASE_URL}/rest/v1/stock_requisitions?select=id,kind,status,items,total_estimated_cost&limit=5`,
      { headers },
    );
    expect([200, 206]).toContain(reqRes.status);
    const requisitions = await reqRes.json();
    for (const req of requisitions) {
      expect(['requisicao_d1', 'transferencia', 'solicitacao_compra']).toContain(req.kind);
      expect(['pendente', 'separada', 'parcial_devolvida', 'concluida']).toContain(req.status);
      expect(Array.isArray(req.items)).toBe(true);
    }
  });

  it('deve validar integração completa das 15 tabelas v0.4.0 e rejeitar token inválido', async () => {
    const responses = await Promise.all(
      ALL_15_TABLES.map((table) =>
        fetch(`${SUPABASE_URL}/rest/v1/${table}?select=id&limit=1`, { headers }),
      ),
    );

    for (const res of responses) {
      expect([200, 206]).toContain(res.status);
    }

    const unauthorizedRes = await fetch(
      `${SUPABASE_URL}/rest/v1/stock_requisitions?select=id&limit=1`,
      {
        headers: {
          apikey: 'token-invalido-qa4',
          Authorization: 'Bearer token-invalido-qa4',
          Accept: 'application/json',
        },
      },
    );
    expect(unauthorizedRes.ok).toBe(false);
  });
});

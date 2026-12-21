import { randomUUID } from 'node:crypto';
import { expect, test } from 'playwright/test';
import {
  calculateProteinYield,
  determineStockStatus,
} from '../../../../src/domain/stockRules';
import { openLabApi } from '../lab-api';

type Kind = 'string' | 'number' | 'boolean' | 'timestamp' | 'array' | 'json';
type Column = Kind | `${Kind}?` | readonly string[];

const contracts: Record<string, Record<string, Column>> = {
  waste_records: {
    id: 'string', unit_id: 'string', timestamp: 'string', period: 'string',
    operation_type: 'string', unit_name: 'string',
    category: ['pre_preparo', 'sobra_limpa', 'resto_ingesto'],
    item_or_recipe_name: 'string', weight_kg: 'number',
    gastronorm_count: 'number?', weight_per_gastronorm_kg: 'number?',
    food_group: 'string?', estimated_cost_per_kg: 'number',
    total_loss_brl: 'number', reason: 'string', reported_by: 'string',
    action_taken: 'string?', created_at: 'timestamp?',
  },
  temperature_logs: {
    id: 'string', unit_id: 'string?', equipment: 'string',
    equipment_type: ['quente', 'frio'], temperature: 'number',
    is_compliant: 'boolean', time_str: 'string', shift: 'string',
    recorded_at: 'timestamp?',
  },
  system_heartbeat: {
    id: 'string', environment: 'string',
    last_ping_at: 'timestamp', source: 'string',
  },
  kitchen_units: {
    id: 'string',
    name: 'string',
    code: 'string',
    type: ['industrial', 'hospitalar', 'escolar'],
    address: 'string',
    manager_name: 'string',
    contact_email: 'string',
    average_pax_per_day: 'number',
    contract_price_per_pax: 'number',
    status: ['ativa', 'manutencao', 'inativa'],
    created_at: 'timestamp?',
  },
  technical_sheets: {
    id: 'string',
    title: 'string',
    category: ['principal', 'guarnicao', 'salada', 'sobremesa', 'bebida', 'molho', 'lanche'],
    target_audience: 'array',
    dietary_tags: 'array',
    yield_portions: 'number',
    portion_size_grams: 'number',
    preparation_time_min: 'number',
    preparation_method: 'string?',
    cooking_factor: 'number',
    ingredients: 'json',
    total_cost: 'number',
    cost_per_portion: 'number',
    suggested_selling_price: 'number',
    margin_percent: 'number',
    allergens_summary: 'array',
    allergens: 'array',
    created_at: 'timestamp?',
  },
  tenant_configs: {
    id: 'string',
    company_name: 'string',
    trading_name: 'string',
    cnpj: 'string',
    primary_color: 'string',
    active_plan: 'string',
    enabled_modules: 'json?',
    updated_at: 'timestamp?',
  },
};

const requisitionContracts: Record<string, string> = {
  daily_menu_plans: [
    'id', 'unit_id', 'date_str', 'day_of_week', 'shift', 'planned_pax',
    'price_per_pax_contracted', 'principais_ids', 'guarnicoes_ids',
    'bases_ids', 'saladas_ids', 'molhos_ids', 'sobremesas_ids',
    'bebidas_ids', 'dietas_ids', 'notes',
  ].join(','),
  stock_requisitions: [
    'id', 'code', 'kind', 'status', 'source_unit_id', 'source_unit_name',
    'target_unit_id', 'target_unit_name', 'target_date_str', 'menu_plan_id',
    'requested_by', 'approved_by', 'separated_at', 'returned_at',
    'notes', 'items', 'total_estimated_cost', 'created_at',
  ].join(','),
  proposal_quotes: [
    'id', 'unit_id', 'client_name', 'event_type', 'event_date', 'pax',
    'raw_food_cost', 'disposables_cost', 'staff_cost', 'logistics_cost',
    'target_margin_percent', 'final_price_per_pax',
    'total_proposal_value', 'status', 'items_included',
  ].join(','),
};

test.describe('QA-3 | Contratos da API Supabase HML', () => {
  test('contratos de pesagem, termometria e heartbeat', async () => {
    const api = await openLabApi();

    try {
      for (const [table, columns] of Object.entries(contracts)) {
        const select = Object.keys(columns).join(',');
        const response = await api.get(`/rest/v1/${table}`, {
          headers: { Prefer: 'count=exact' },
          params: { select, limit: 5 },
        });

        expect([200, 206]).toContain(response.status());

        const range = response.headers()['content-range'];
        expect(range).toMatch(/\/\d+$/);

        const rows = await response.json() as Record<string, unknown>[];
        expect(Array.isArray(rows)).toBe(true);
        expect(rows.length).toBeGreaterThan(0);

        for (const row of rows) {
          expect(Object.keys(row).sort()).toEqual(Object.keys(columns).sort());

          for (const [name, kind] of Object.entries(columns)) {
            const value = row[name];

            if (typeof kind !== 'string') {
              expect(kind).toContain(value);
              continue;
            }

            if (kind === 'array') {
              expect(Array.isArray(value), `${table}.${name}`).toBe(true);
              continue;
            }

            if (kind === 'json' || kind === 'json?') {
              if (kind === 'json?' && value === null) continue;
              expect(
                value !== null && typeof value === 'object',
                `${table}.${name}`,
              ).toBe(true);
              continue;
            }
            if (kind.endsWith('?') && value === null) continue;

            const type = kind.replace(/\?$/, '');
            expect(typeof value).toBe(
              type === 'timestamp' ? 'string' : type,
            );

            if (type === 'timestamp') {
              expect(Number.isFinite(Date.parse(String(value)))).toBe(true);
            }
          }
        }
      }
    } finally {
      await api.dispose();
    }
  });

  for (const [table, columns] of Object.entries(requisitionContracts)) {
    test(`deve consultar o contrato de ${table}`, async () => {
      const api = await openLabApi();

      try {
        const response = await api.get(`/rest/v1/${table}`, {
          params: { select: columns, limit: 1 },
        });

        expect(response.status(), `Falha na tabela ${table}`).toBe(200);

        const data = await response.json();
        expect(data).toEqual(expect.any(Array));

        if (data.length > 0) {
          expect(data[0]).toHaveProperty('id');
        }
      } finally {
        await api.dispose();
      }
    });
  }
});

// ===========================================================================
// Bloco de Pedro (QA-3, Sprint 2): ingredients, stock_movements e protein_processing_logs
// ===========================================================================

// ---------------------------------------------------------------------------
// Estoque, Açougue e Kardex: ingredients, stock_movements, protein_processing_logs.
// Colunas, tipos e nulabilidade conforme supabase/schema.sql v0.4.0.
// Os nomes (StockKind, StockColumn, stockContracts) são próprios deste bloco
// para que ele conviva com os blocos dos outros integrantes no mesmo arquivo.
// ---------------------------------------------------------------------------

type StockKind = 'string' | 'number' | 'timestamp' | 'array' | 'json';
type StockColumn =
  | StockKind
  | `${StockKind}?`
  | { oneOf: readonly string[]; nullable?: boolean };

const stockContracts: Record<string, Record<string, StockColumn>> = {
  ingredients: {
    id: 'string',
    unit_id: 'string?',
    name: 'string',
    item_type: { oneOf: ['alimento', 'descartavel', 'higiene', 'utensilio', 'equipamento'], nullable: true },
    category: 'string',
    unit: { oneOf: ['kg', 'g', 'l', 'L', 'ml', 'un', 'cx', 'pct', 'rolo'] },
    current_stock: 'number',
    min_stock: 'number',
    unit_cost: 'number',
    supplier: 'string',
    brand: 'string?',
    barcode: 'string?',
    lot_number: 'string?',
    expiration_date: 'string?',
    status: { oneOf: ['normal', 'baixo', 'vencendo', 'vencido'], nullable: true },
    allergens: 'array?',
    location: 'string?',
    batches: 'json?',
    updated_at: 'timestamp?',
  },
  stock_movements: {
    id: 'string',
    ingredient_id: 'string',
    ingredient_name: 'string',
    batch_id: 'string?',
    lot_number: 'string?',
    brand: 'string?',
    type: { oneOf: ['entrada', 'saida', 'perda', 'ajuste'] },
    quantity: 'number',
    unit: 'string',
    unit_cost: 'number?',
    total_cost: 'number?',
    previous_stock: 'number',
    new_stock: 'number',
    reason: 'string',
    document_number: 'string?',
    timestamp: 'string',
    user_name: 'string',
    created_at: 'timestamp?',
  },
  protein_processing_logs: {
    id: 'string',
    unit_id: 'string?',
    unit_name: 'string',
    date_str: 'string',
    month_ref: 'string',
    category: { oneOf: ['bovino', 'aves', 'suino', 'peixe', 'embutidos', 'miudos'] },
    ingredient_id: 'string?',
    item_name: 'string',
    supplier: 'string?',
    lot_number: 'string?',
    gross_weight_kg: 'number',
    thawed_weight_kg: 'number?',
    trim_loss_kg: 'number',
    reject_loss_kg: 'number',
    net_weight_kg: 'number',
    total_loss_kg: 'number',
    loss_percent: 'number',
    actual_correction_factor: 'number',
    max_allowed_loss_percent: 'number',
    status: { oneOf: ['dentro_da_meta', 'acima_do_limite'] },
    operator_name: 'string',
    notes: 'string?',
    created_at: 'timestamp?',
  },
};

// Verifica um valor retornado pela API contra a coluna do contrato.
function expectColumn(label: string, value: unknown, column: StockColumn) {
  if (typeof column === 'object') {
    if (value === null && column.nullable) return;
    expect(column.oneOf, label).toContain(value);
    return;
  }
  const nullable = column.endsWith('?');
  const kind = column.replace(/\?$/, '') as StockKind;
  if (nullable && value === null) return;
  expect(value, `${label} não pode ser nulo`).not.toBeNull();
  switch (kind) {
    case 'array':
      expect(Array.isArray(value), label).toBe(true);
      return;
    case 'json':
      expect(typeof value === 'object', label).toBe(true);
      return;
    case 'timestamp':
      expect(typeof value, label).toBe('string');
      expect(Number.isFinite(Date.parse(String(value))), label).toBe(true);
      return;
    default:
      expect(typeof value, label).toBe(kind);
  }
}

// Linhas sintéticas do ciclo de escrita; o prefixo qa3-s2- identifica o que o teste criou.
function syntheticRow(table: string, id: string): Record<string, unknown> {
  if (table === 'ingredients') {
    const status = determineStockStatus(false, false, false);
    return {
      id, unit_id: null, name: `APONTI QA-3 contrato ${id}`, item_type: 'alimento',
      category: 'carnes', unit: 'kg', current_stock: 12.5, min_stock: 3, unit_cost: 11.9,
      supplier: 'Fornecedor sintético QA-3', brand: null, barcode: null,
      lot_number: `QA3-${id}`, expiration_date: '2099-12-31', status,
      allergens: [], location: null, batches: [],
    };
  }
  if (table === 'stock_movements') {
    return {
      id, ingredient_id: `qa3-s2-ing-${id}`, ingredient_name: 'APONTI QA-3 contrato',
      batch_id: null, lot_number: null, brand: null, type: 'saida', quantity: 2,
      unit: 'kg', unit_cost: null, total_cost: null, previous_stock: 12.5, new_stock: 10.5,
      reason: 'Contrato QA-3 (registro sintético)', document_number: null,
      timestamp: '01/01, 00:00', user_name: 'QA-3',
    };
  }
  const yieldResult = calculateProteinYield({
    grossWeightKg: 10, thawedWeightKg: 9.8, trimLossKg: 0.8, rejectLossKg: 0.2, category: 'aves',
  });
  return {
    id, unit_id: null, unit_name: 'Contrato QA-3', date_str: '2099-12-31', month_ref: '2099-12',
    category: 'aves', ingredient_id: null, item_name: 'APONTI QA-3 contrato', supplier: null,
    lot_number: null, gross_weight_kg: 10, thawed_weight_kg: 9.8, trim_loss_kg: 0.8,
    reject_loss_kg: 0.2, net_weight_kg: yieldResult.netWeightKg,
    total_loss_kg: yieldResult.totalLossKg, loss_percent: yieldResult.lossPercent,
    actual_correction_factor: yieldResult.actualCorrectionFactor,
    max_allowed_loss_percent: yieldResult.maxAllowedLossPercent, status: yieldResult.status,
    operator_name: 'QA-3', notes: null,
  };
}

// Campo e valor inválidos que o banco deve recusar (CHECK) por tabela.
const invalidEnum: Record<string, { field: string; value: string }> = {
  ingredients: { field: 'unit', value: 'tonelada' },
  stock_movements: { field: 'type', value: 'transferencia' },
  protein_processing_logs: { field: 'category', value: 'vegetal' },
};
// Coluna NOT NULL que o banco deve exigir (sem valor padrão) por tabela.
const requiredField: Record<string, string> = {
  ingredients: 'supplier',
  stock_movements: 'ingredient_name',
  protein_processing_logs: 'item_name',
};

test.describe('contratos de estoque, açougue e Kardex', () => {
  for (const [table, columns] of Object.entries(stockContracts)) {
    const select = Object.keys(columns).join(',');

    test(`GET /rest/v1/${table} respeita paginação e schema v0.4.0`, async () => {
      const api = await openLabApi();
      try {
        const response = await api.get(`/rest/v1/${table}`, {
          headers: { Prefer: 'count=exact' },
          params: { select, limit: 5 },
        });
        expect([200, 206], `HTTP em ${table}`).toContain(response.status());
        expect(response.headers()['content-type']).toMatch(/^application\/json\b/i);
        const range = response.headers()['content-range'];
        expect(range, 'resposta a Prefer: count=exact').toMatch(/\/\d+$/);

        const rows = await response.json() as Record<string, unknown>[];
        expect(Array.isArray(rows)).toBe(true);
        expect(rows.length, 'é necessária uma amostra HML para validar tipos').toBeGreaterThan(0);
        const total = Number(range.split('/')[1]);
        expect(rows).toHaveLength(Math.min(total, 5));
        expect(response.status(), 'status para página completa ou parcial').toBe(total > 5 ? 206 : 200);

        for (const row of rows) {
          expect(Object.keys(row).sort()).toEqual(Object.keys(columns).sort());
          for (const [name, column] of Object.entries(columns)) {
            expectColumn(`${table}.${name}`, row[name], column);
          }
        }

        const filtered = await api.get(`/rest/v1/${table}`, {
          params: { select, id: `eq.${rows[0].id}` },
        });
        expect(filtered.status(), 'status documentado para a leitura de um registro').toBe(200);
        expect(await filtered.json()).toEqual([rows[0]]);
      } finally {
        await api.dispose();
      }
    });

    test(`GET /rest/v1/${table} recusa coluna inexistente`, async () => {
      const api = await openLabApi();
      try {
        const response = await api.get(`/rest/v1/${table}`, {
          params: { select: 'id,coluna_inexistente_qa3', limit: 1 },
        });
        expect(response.status()).toBe(400);
        expect(response.headers()['content-type']).toMatch(/^application\/json\b/i);
        const error = await response.json() as { code?: string; message?: string };
        expect(error.code, 'código de coluna inexistente do PostgreSQL').toBe('42703');
        expect(error.message).toContain('coluna_inexistente_qa3');
      } finally {
        await api.dispose();
      }
    });

    test(`POST/DELETE /rest/v1/${table} grava, atualiza e remove um registro sintético`, async () => {
      const api = await openLabApi();
      const id = `qa3-s2-${randomUUID()}`;
      const path = `/rest/v1/${table}`;
      try {
        const row = syntheticRow(table, id);
        const absent = await api.get(path, { params: { select: 'id', id: `eq.${id}` } });
        expect(await absent.json(), 'o ID sintético não pode existir antes do teste').toEqual([]);

        const created = await api.post(path, {
          headers: { Prefer: 'return=representation' },
          data: row,
        });
        expect(created.status(), 'POST de um registro válido').toBe(201);
        const [echo] = await created.json() as Record<string, unknown>[];
        for (const [field, value] of Object.entries(row)) {
          expect(echo[field], `${table}.${field} devolvido pelo POST`).toEqual(value);
        }

        // Mesmo upsert usado pelo aplicativo: merge-duplicates pelo ID.
        const changed = table === 'stock_movements'
          ? { reason: 'Contrato QA-3 (atualizado)' }
          : table === 'ingredients'
          ? { current_stock: 7.25 }
          : { notes: 'Contrato QA-3 (atualizado)' };
        const upserted = await api.post(path, {
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          data: { ...row, ...changed },
        });
        // O PostgREST do Lab responde 200 quando o upsert atualiza uma linha existente (201 só ao criar).
        // Aceitamos os dois para não prender o contrato a uma versão do PostgREST.
        expect([200, 201], 'upsert de um ID existente').toContain(upserted.status());

        const read = await api.get(path, { params: { select, id: `eq.${id}` } });
        expect(read.status()).toBe(200);
        const rows = await read.json() as Record<string, unknown>[];
        expect(rows).toHaveLength(1);
        for (const [name, column] of Object.entries(columns)) {
          expectColumn(`${table}.${name}`, rows[0][name], column);
        }
        for (const [field, value] of Object.entries(changed)) {
          expect(rows[0][field], `${table}.${field} após o upsert`).toEqual(value);
        }
      } finally {
        try {
          await api.delete(path, { params: { id: `eq.${id}` } });
          const confirmed = await api.get(path, { params: { select: 'id', id: `eq.${id}` } });
          expect(confirmed.status()).toBe(200);
          expect(await confirmed.json(), `remoção do registro sintético de ${table}`).toEqual([]);
        } finally {
          await api.dispose();
        }
      }
    });

    test(`POST /rest/v1/${table} rejeita valor fora do domínio e campo obrigatório ausente`, async () => {
      const api = await openLabApi();
      const path = `/rest/v1/${table}`;
      const ids = [`qa3-s2-${randomUUID()}`, `qa3-s2-${randomUUID()}`];
      try {
        const { field, value } = invalidEnum[table];
        const badDomain = await api.post(path, {
          data: { ...syntheticRow(table, ids[0]), [field]: value },
        });
        expect(badDomain.status(), `${table}.${field}=${value}`).toBe(400);
        expect((await badDomain.json() as { code?: string }).code, 'violação de CHECK').toBe('23514');

        const missing = { ...syntheticRow(table, ids[1]) };
        delete missing[requiredField[table]];
        const badRequired = await api.post(path, { data: missing });
        expect(badRequired.status(), `${table}.${requiredField[table]} ausente`).toBe(400);
        expect((await badRequired.json() as { code?: string }).code, 'violação de NOT NULL').toBe('23502');
      } finally {
        try {
          // Se o banco aceitar um payload inválido, o registro sintético é removido.
          for (const id of ids) await api.delete(path, { params: { id: `eq.${id}` } });
        } finally {
          await api.dispose();
        }
      }
    });
  }
});
import './jacqueline-contracts';

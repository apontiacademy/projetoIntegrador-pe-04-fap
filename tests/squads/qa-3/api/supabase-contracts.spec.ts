import { expect, test } from 'playwright/test';
import { openLabApi } from '../lab-api';

type Kind = 'string' | 'number' | 'boolean' | 'timestamp';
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
import './jacqueline-contracts';

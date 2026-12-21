import { expect, test } from '@playwright/test';
import { openLabApi } from '../lab-api';

type Column = 'string' | 'number' | 'email' | 'timestamp' | 'date' | 'string?' | 'number?' | 'timestamp?' | readonly string[];

// A projeção de app_users é a lista pública explicitamente autorizada pelo OpenAPI.
const contracts: Record<string, Record<string, Column>> = {
  app_users: {
    id: 'string', email: 'email', full_name: 'string',
    role: ['admin', 'gerente', 'nutricionista', 'cozinheiro', 'estoquista', 'financeiro', 'atendente'],
    unit_id: 'string?', created_at: 'timestamp?', updated_at: 'timestamp?',
  },
  kds_dish_status: {
    id: 'string', unit_id: 'string?', date_str: 'date', shift: 'string', recipe_id: 'string',
    status: ['a_iniciar', 'preparando', 'pronto'],
    started_at: 'timestamp?', completed_at: 'timestamp?', updated_at: 'timestamp?',
  },
  hot_box_deliveries: {
    id: 'string', unit_id: 'string?', client_name: 'string', vehicle_plate: 'string',
    driver_name: 'string', departure_time: 'string', arrival_time_estimated: 'string',
    dispatch_temp_celsius: 'number', arrival_temp_celsius: 'number?',
    status: ['em_preparo', 'em_transito', 'entregue', 'nao_conforme'],
    boxes_count: 'number', seal_number: 'string', pax_count: 'number', updated_at: 'timestamp?',
  },
};

function valid(value: unknown, column: Column): boolean {
  if (typeof column !== 'string') return typeof value === 'string' && column.includes(value);
  if (value === null) return column.endsWith('?');
  const kind = column.replace(/\?$/, '');
  if (kind === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (typeof value !== 'string') return false;
  if (kind === 'timestamp') return Number.isFinite(Date.parse(value));
  if (kind === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (kind === 'date') return /^\d{4}-\d{2}-\d{2}$/.test(value);
  return true;
}

test.describe('contratos de usuários públicos, fila KDS e Hot Box', () => {
  for (const [table, columns] of Object.entries(contracts)) {
    test('GET /rest/v1/' + table + ' respeita projeção pública, paginação e schema v0.4.0', async () => {
      const api = await openLabApi();
      try {
        const select = Object.keys(columns).join(',');
        const response = await api.get('/rest/v1/' + table, {
          headers: { Prefer: 'count=exact' },
          params: { select, limit: 5 },
        });
        expect([200, 206]).toContain(response.status());
        expect(response.headers()['content-type']).toMatch(/^application\/json\b/i);
        const range = response.headers()['content-range'];
        expect(range).toMatch(/\/\d+$/);
        const total = Number(range.split('/')[1]);
        const rows = await response.json() as Record<string, unknown>[];
        expect(Array.isArray(rows)).toBe(true);
        expect(rows.length).toBeGreaterThan(0);
        expect(rows.length).toBe(Math.min(total, 5));
        expect(response.status()).toBe(total > 5 ? 206 : 200);
        for (const row of rows) {
          expect(Object.keys(row).sort()).toEqual(Object.keys(columns).sort());
          for (const [field, column] of Object.entries(columns)) {
            // Registra só o nome do campo em eventual falha, sem conteúdo dos dados.
            expect(valid(row[field], column), table + '.' + field).toBe(true);
          }
        }
        const single = await api.get('/rest/v1/' + table, {
          params: { select, id: 'eq.' + rows[0].id },
        });
        expect(single.status()).toBe(200);
        const match = await single.json() as Record<string, unknown>[];
        expect(match.length).toBe(1);
        expect(match[0].id === rows[0].id).toBe(true);
        expect(Object.keys(match[0]).sort()).toEqual(Object.keys(columns).sort());
      } finally {
        await api.dispose();
      }
    });
  }
});

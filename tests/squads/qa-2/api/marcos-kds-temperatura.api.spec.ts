import { test, expect } from 'playwright/test';
import { LAB_SUPABASE_URL, buildSupabaseHeaders } from '../helpers/auth';

test.describe('QA-2 API - Marcos (temperature_logs, kds_dish_status, system_heartbeat)', () => {
  const headers = buildSupabaseHeaders({ Prefer: 'return=representation' });

  test('valida status HTTP, headers e schema de temperature_logs', async ({ request }) => {
    const res = await request.get(`${LAB_SUPABASE_URL}/rest/v1/temperature_logs?limit=5`, {
      headers,
    });
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');

    const rows = await res.json();
    expect(Array.isArray(rows)).toBeTruthy();

    for (const row of rows) {
      expect(row).toHaveProperty('id');
      expect(row).toHaveProperty('equipment');
      expect(row).toHaveProperty('temperature');
      expect(row).toHaveProperty('is_compliant');
      expect(typeof row.temperature).toBe('number');
      expect(typeof row.is_compliant).toBe('boolean');
    }
  });

  test('valida status HTTP, headers e schema de kds_dish_status', async ({ request }) => {
    const res = await request.get(`${LAB_SUPABASE_URL}/rest/v1/kds_dish_status?limit=5`, {
      headers,
    });
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');

    const rows = await res.json();
    expect(Array.isArray(rows)).toBeTruthy();

    for (const row of rows) {
      expect(row).toHaveProperty('id');
      expect(row).toHaveProperty('recipe_id');
      expect(row).toHaveProperty('status');
    }
  });

  test('valida status HTTP, headers e schema de system_heartbeat', async ({ request }) => {
    const res = await request.get(`${LAB_SUPABASE_URL}/rest/v1/system_heartbeat?limit=5`, {
      headers,
    });
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');

    const rows = await res.json();
    expect(Array.isArray(rows)).toBeTruthy();

    for (const row of rows) {
      expect(row).toHaveProperty('id');
      expect(row).toHaveProperty('environment');
      expect(row).toHaveProperty('last_ping_at');
      expect(row).toHaveProperty('source');
    }
  });
});

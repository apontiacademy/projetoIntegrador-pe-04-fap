
import { test, expect } from 'playwright/test';
import { fetchLabTable } from '../helpers/auth';

test.describe('QA-2 Camila - API de Estoque', () => {

  test('deve validar a tabela stock_requisitions', async ({ request }) => {
    const { response, headers } = await fetchLabTable(
      request,
      'stock_requisitions',
      'return=representation'
    );

    expect(headers.apikey).toBeTruthy();
    expect(headers.Authorization).toMatch(/^Bearer\s+.+/);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);

    if (body.length > 0) {
      expect(body[0]).toHaveProperty('id');
      expect(body[0]).toHaveProperty('code');
      expect(body[0]).toHaveProperty('kind');
      expect(body[0]).toHaveProperty('status');
      expect(body[0]).toHaveProperty('source_unit_id');
      expect(body[0]).toHaveProperty('items');
      expect(body[0]).toHaveProperty('total_estimated_cost');
    }
  });

  test('deve validar a tabela stock_movements', async ({ request }) => {
    const { response, headers } = await fetchLabTable(
      request,
      'stock_movements',
      'return=representation'
    );

    expect(headers.apikey).toBeTruthy();
    expect(headers.Authorization).toMatch(/^Bearer\s+.+/);
    expect(headers.Prefer).toBe('return=representation');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);

    if (body.length > 0) {
      expect(body[0]).toHaveProperty('id');
      expect(body[0]).toHaveProperty('ingredient_id');
      expect(body[0]).toHaveProperty('type');
      expect(body[0]).toHaveProperty('quantity');
      expect(body[0]).toHaveProperty('previous_stock');
      expect(body[0]).toHaveProperty('new_stock');
      expect(body[0]).toHaveProperty('reason');
      expect(body[0]).toHaveProperty('user_name');
    }
  });

});

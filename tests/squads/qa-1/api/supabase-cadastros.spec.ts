
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// funcao p ler as configurações do ambiente HML
const envFile = readFileSync('.env.local', 'utf-8');

// funcao p converter o conteúdo do arquivo .env.local em um objeto chave-valor
const env = Object.fromEntries(
  envFile
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith('#'))
    .map((line) => {
      const [key, ...values] = line.split('=');
      return [key.trim(), values.join('=').trim()];
    }),
);

const SUPABASE_URL = env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY;
const HML_URL = 'https://jwieztnmxcylgpphpqeo.supabase.co';

// funcao p cria os headers utilizados nas requisições
const criarHeadersSupabase = () => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  Prefer: 'count=exact',
});

test.describe('QA-1 - API Supabase | Requisições', () => {
  test.beforeAll(() => {
    // garante que os testes estão apontando pra HML
    expect(SUPABASE_URL).toBe(HML_URL);
    expect(SUPABASE_ANON_KEY).toBeTruthy();
  });

  test('deve consultar uma tabela do Supabase HML e validar os dados', async ({ request }) => {
    const headers = criarHeadersSupabase();

    const response = await request.get(
      `${HML_URL}/rest/v1/temperature_logs?select=*&limit=1`,
      { headers },
    );

    // validação do status HTTP
    expect([200, 206]).toContain(response.status());

    // validação dos headers da resposta
    expect(response.headers()['content-type']).toContain('application/json');
    expect(response.headers()['content-range']).toBeDefined();

    // validação da estrutura do retorno
    const body = await response.json();

    expect(Array.isArray(body)).toBe(true);

    // validação dos tipos dos campos, caso exista algum registro
    if (body.length > 0) {
      const registro = body[0];

      expect(typeof registro).toBe('object');
      expect(registro).not.toBeNull();

      for (const [campo, valor] of Object.entries(registro)) {
        expect(campo).toBeTruthy();

        expect(
          valor === null ||
          ['string', 'number', 'boolean'].includes(typeof valor),
        ).toBe(true);
      }
    }
  });

  test('deve configurar corretamente os headers da requisição', () => {
    const headers = criarHeadersSupabase();

    expect(headers.apikey).toBe(SUPABASE_ANON_KEY);
    expect(headers.Authorization).toBe(`Bearer ${SUPABASE_ANON_KEY}`);
    expect(headers.Prefer).toBe('count=exact');
  });

  test('deve rejeitar uma chave de autenticação inválida', async ({ request }) => {
    const response = await request.get(
      `${HML_URL}/rest/v1/temperature_logs?select=*&limit=1`,
      {
        headers: {
          apikey: 'chave-invalida',
          Authorization: 'Bearer chave-invalida',
        },
      },
    );

    // validação da rejeição da autenticação
    expect([401, 403]).toContain(response.status());
  });
});

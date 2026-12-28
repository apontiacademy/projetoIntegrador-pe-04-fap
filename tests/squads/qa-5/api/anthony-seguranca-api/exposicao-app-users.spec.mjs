/**
 * Contrato de segurança da tabela app_users na API PostgREST do HML (somente leitura).
 * Oráculo: Swagger oficial ("Regra de projeção segura (app_users): jamais usar select=*;
 * projetar apenas id,email,full_name,role,unit_id,created_at,updated_at") e SRS v5.0
 * (PIN e senha são credenciais).
 *
 * Todas as consultas usam limit=0: o servidor valida as colunas pedidas, mas devolve zero
 * linhas. Assim o teste prova se a coluna está liberada sem ler nenhum dado.
 *   HTTP 200 + []  -> a chave anon pode ler a coluna
 *   HTTP 400 42703 -> a coluna não existe (controle)
 *   HTTP 401/403   -> a coluna está protegida (resultado esperado para pin e password_hash)
 *
 * Os testes marcados com { todo } descrevem o comportamento esperado e hoje falham
 * (achado QA5-ANT-01 em tests/squads/qa-5/unit/anthony-cobertura-unit/COBERTURA.md).
 * O node:test mostra a falha, mas não derruba a execução.
 *
 * Como rodar (na raiz do repositório, com SUPABASE_HML_URL e SUPABASE_HML_ANON_KEY no ambiente):
 *   node --test tests/squads/qa-5/api/anthony-seguranca-api/exposicao-app-users.spec.mjs
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApiClient } from '../gustavo-contratos-api/helpers/api-client.mjs';

const PROJECAO_SEGURA = 'id,email,full_name,role,unit_id,created_at,updated_at';
const PENDENCIA = 'QA5-ANT-01: a chave anon ainda lê esta coluna no HML';

let api;

before(async () => {
  api = await createApiClient();
});

after(async () => {
  await api?.dispose();
});

async function consultar(colunas) {
  const response = await api.get(`app_users?select=${colunas}&limit=0`);
  const corpo = await response.text();
  return { status: response.status(), corpo };
}

test('GET /app_users com a projeção segura do Swagger responde 200 com lista JSON', async () => {
  const { status, corpo } = await consultar(PROJECAO_SEGURA);

  assert.equal(status, 200, `HTTP ${status}`);
  assert.deepEqual(JSON.parse(corpo), []);
});

test('controle: coluna inexistente responde 400 com o código 42703', async () => {
  const { status, corpo } = await consultar('coluna_que_nao_existe');

  assert.equal(status, 400, `HTTP ${status}`);
  assert.equal(JSON.parse(corpo).code, '42703');
});

for (const coluna of ['pin', 'password_hash']) {
  test(`GET /app_users não libera a coluna ${coluna} para a chave anon`, { todo: PENDENCIA }, async () => {
    const { status } = await consultar(coluna);

    assert.ok(
      status === 401 || status === 403,
      `Esperado 401/403 (coluna protegida); recebido HTTP ${status} (coluna ${coluna} legível com a chave pública).`
    );
  });
}


import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createApiClient } from '../helpers/api-client.mjs';

let api;

before(async () => {
  api = await createApiClient();
});

after(async () => {
  await api?.dispose();
});

// Gera dados válidos para os cenários de teste.
function createValidUnit() {
  const uniqueId = randomUUID();

  return {
    id: `qa5-negative-${uniqueId}`,
    name: `Unidade QA ${uniqueId}`,
    code: `QA-${uniqueId}`,
    type: 'industrial',
    address: 'Endereço temporário para teste',
    manager_name: 'Responsável QA',
    contact_email: `qa-${uniqueId}@example.com`,
    average_pax_per_day: 100,
    contract_price_per_pax: 15.50,
  };
}

// Valida se a API rejeita corretamente uma requisição inválida.
async function assertPostRejected(payload, description) {
  const response = await api.post('kitchen_units', {
    data: payload,
    headers: {
      Prefer: 'return=representation',
    },
  });

  const body = await response.text();

  assert.ok(
    response.status() >= 400 && response.status() < 500,
    `${description}: esperado erro HTTP 4xx, recebido HTTP ${response.status()}: ${body}`
  );

  let error;

  try {
    error = JSON.parse(body);
  } catch {
    assert.fail(
      `${description}: a API deveria retornar um erro JSON válido: ${body}`
    );
  }

  assert.ok(
    error.message || error.code,
    `${description}: resposta sem mensagem ou código de erro.`
  );

  console.log(
    `${description}: HTTP ${response.status()} - operação rejeitada corretamente.`
  );
}

// 1. Campos obrigatórios ausentes.
test('POST /kitchen_units - rejeita registro sem campos obrigatórios', async () => {
  const invalidUnit = {
    id: `qa5-negative-${randomUUID()}`,
    type: 'industrial',
  };

  await assertPostRejected(
    invalidUnit,
    'POST sem campos obrigatórios'
  );
});

// 2. Tipo de unidade fora dos valores permitidos.
test('POST /kitchen_units - rejeita tipo de unidade inválido', async () => {
  const invalidUnit = {
    ...createValidUnit(),
    type: 'residencial',
  };

  await assertPostRejected(
    invalidUnit,
    'POST com tipo de unidade inválido'
  );
});

// 3. Status fora dos valores permitidos.
test('POST /kitchen_units - rejeita status inválido', async () => {
  const invalidUnit = {
    ...createValidUnit(),
    status: 'bloqueada',
  };

  await assertPostRejected(
    invalidUnit,
    'POST com status inválido'
  );
});

// 4. Tipo de dado incompatível com a coluna NUMERIC.
test('POST /kitchen_units - rejeita valor textual em campo numérico', async () => {
  const invalidUnit = {
    ...createValidUnit(),
    average_pax_per_day: 'cem pessoas',
  };

  await assertPostRejected(
    invalidUnit,
    'POST com valor textual em campo numérico'
  );
});

// 5. ID duplicado: a chave primária não permite duplicidade.
test('POST /kitchen_units - rejeita ID duplicado', async () => {
  const uniqueId = randomUUID();

  const firstUnit = {
    id: `qa5-negative-${uniqueId}`,
    name: `Unidade QA ${uniqueId} A`,
    code: `QA-A-${uniqueId}`,
    type: 'industrial',
    address: 'Endereço temporário A',
    manager_name: 'Responsável QA',
    contact_email: `qa-a-${uniqueId}@example.com`,
  };

  const secondUnit = {
    ...firstUnit,
    name: `Unidade QA ${uniqueId} B`,
    code: `QA-B-${uniqueId}`,
    contact_email: `qa-b-${uniqueId}@example.com`,
  };

  let firstCreated = false;

  try {
    // Cria o primeiro registro.
    const firstResponse = await api.post('kitchen_units', {
      data: firstUnit,
      headers: {
        Prefer: 'return=representation',
      },
    });

    const firstBody = await firstResponse.text();

    assert.equal(
      firstResponse.status(),
      201,
      `Falha ao criar primeiro registro: ${firstBody}`
    );

    firstCreated = true;

    console.log('Primeiro registro criado para teste de duplicidade.');

    // Tenta criar outro registro com o mesmo ID.
    await assertPostRejected(
      secondUnit,
      'POST com ID duplicado'
    );
  } finally {
    // Remove o primeiro registro temporário.
    if (firstCreated) {
      const cleanup = await api.delete(
        `kitchen_units?id=eq.${encodeURIComponent(firstUnit.id)}`
      );

      assert.ok(
        [200, 204].includes(cleanup.status()),
        `Falha ao remover registro temporário: HTTP ${cleanup.status()}`
      );

      console.log('Limpeza: registro temporário removido.');
    }
  }
});

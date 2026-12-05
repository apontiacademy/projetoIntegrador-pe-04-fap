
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

function createValidUnit() {
  const uniqueId = randomUUID();

  return {
    id: `qa5-patch-${uniqueId}`,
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

async function createTemporaryUnit() {
  const unit = createValidUnit();

  const response = await api.post('kitchen_units', {
    data: unit,
    headers: {
      Prefer: 'return=representation',
    },
  });

  const body = await response.text();

  assert.equal(
    response.status(),
    201,
    `Falha ao criar unidade temporária: ${body}`
  );

  return unit.id;
}

async function removeTemporaryUnit(id) {
  const response = await api.delete(
    `kitchen_units?id=eq.${encodeURIComponent(id)}`
  );

  assert.ok(
    [200, 204].includes(response.status()),
    `Falha ao remover unidade temporária: HTTP ${response.status()}`
  );
}

async function assertPatchRejected(id, payload, description) {
  const response = await api.patch(
    `kitchen_units?id=eq.${encodeURIComponent(id)}`,
    {
      data: payload,
      headers: {
        Prefer: 'return=representation',
      },
    }
  );

  const body = await response.text();

  assert.equal(
    response.status(),
    400,
    `${description}: esperado HTTP 400, recebido HTTP ${response.status()}: ${body}`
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
    `${description}: HTTP ${response.status()} - alteração rejeitada corretamente.`
  );
}

test('PATCH /kitchen_units - rejeita tipo de unidade inválido', async () => {
  let unitId;

  try {
    unitId = await createTemporaryUnit();

    await assertPatchRejected(
      unitId,
      { type: 'residencial' },
      'PATCH com tipo de unidade inválido'
    );
  } finally {
    if (unitId) {
      await removeTemporaryUnit(unitId);
    }
  }
});

test('PATCH /kitchen_units - rejeita texto em campo numérico', async () => {
  let unitId;

  try {
    unitId = await createTemporaryUnit();

    await assertPatchRejected(
      unitId,
      { average_pax_per_day: 'cem pessoas' },
      'PATCH com texto em campo numérico'
    );
  } finally {
    if (unitId) {
      await removeTemporaryUnit(unitId);
    }
  }
});

test('PATCH /kitchen_units - rejeita valor nulo em campo obrigatório', async () => {
  let unitId;

  try {
    unitId = await createTemporaryUnit();

    await assertPatchRejected(
      unitId,
      { name: null },
      'PATCH com valor nulo em campo obrigatório'
    );
  } finally {
    if (unitId) {
      await removeTemporaryUnit(unitId);
    }
  }
});

test('PATCH /kitchen_units - não altera registro inexistente', async () => {
  const nonexistentId = `qa5-inexistente-${randomUUID()}`;

  const response = await api.patch(
    `kitchen_units?id=eq.${encodeURIComponent(nonexistentId)}`,
    {
      data: {
        name: 'Tentativa de alteração',
      },
      headers: {
        Prefer: 'return=representation',
      },
    }
  );

  const body = await response.text();

  assert.equal(
    response.status(),
    200,
    `Esperado HTTP 200 para atualização sem registros correspondentes: ${body}`
  );

  const data = JSON.parse(body);

  assert.ok(
    Array.isArray(data),
    'A resposta deveria ser uma lista JSON.'
  );

  assert.equal(
    data.length,
    0,
    'Nenhum registro deveria ser atualizado.'
  );

  console.log(
    'PATCH em registro inexistente: HTTP 200 - nenhum registro alterado.'
  );
});

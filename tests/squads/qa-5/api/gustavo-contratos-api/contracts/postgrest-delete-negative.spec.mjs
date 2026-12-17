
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
    id: `qa5-delete-${uniqueId}`,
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

async function deleteUnit(id) {
  return api.delete(
    `kitchen_units?id=eq.${encodeURIComponent(id)}`,
    {
      headers: {
        Prefer: 'return=representation',
      },
    }
  );
}

test('DELETE /kitchen_units - remove registro existente', async () => {
  let unitId;

  try {
    unitId = await createTemporaryUnit();

    const response = await deleteUnit(unitId);
    const body = await response.text();

    assert.ok(
      [200, 204].includes(response.status()),
      `Esperado HTTP 200 ou 204, recebido HTTP ${response.status()}: ${body}`
    );

    if (response.status() === 200) {
      const deletedRecords = JSON.parse(body);

      assert.equal(
        deletedRecords.length,
        1,
        'A API deveria retornar exatamente um registro removido.'
      );
    }

    console.log(
      `DELETE de registro existente: HTTP ${response.status()} - remoção realizada.`
    );

    const verification = await api.get(
      `kitchen_units?id=eq.${encodeURIComponent(unitId)}&select=id`
    );

    const verificationBody = await verification.text();

    assert.equal(
      verification.status(),
      200,
      `Falha ao verificar remoção: ${verificationBody}`
    );

    const remainingRecords = JSON.parse(verificationBody);

    assert.equal(
      remainingRecords.length,
      0,
      'O registro ainda existe após o DELETE.'
    );

    console.log('GET de verificação: registro removido com sucesso.');
  } finally {
    if (unitId) {
      const cleanup = await api.delete(
        `kitchen_units?id=eq.${encodeURIComponent(unitId)}`
      );

      assert.ok(
        [200, 204].includes(cleanup.status()),
        `Falha na limpeza do registro temporário: HTTP ${cleanup.status()}`
      );
    }
  }
});

test('DELETE /kitchen_units - não altera registros quando o ID não existe', async () => {
  const nonexistentId = `qa5-delete-inexistente-${randomUUID()}`;

  const response = await deleteUnit(nonexistentId);
  const body = await response.text();

  assert.ok(
    [200, 204].includes(response.status()),
    `Esperado HTTP 200 ou 204, recebido HTTP ${response.status()}: ${body}`
  );

  if (response.status() === 200) {
    const deletedRecords = JSON.parse(body);

    assert.equal(
      deletedRecords.length,
      0,
      'Nenhum registro deveria ser removido.'
    );
  }

  console.log(
    `DELETE de registro inexistente: HTTP ${response.status()} - nenhuma linha removida.`
  );
});

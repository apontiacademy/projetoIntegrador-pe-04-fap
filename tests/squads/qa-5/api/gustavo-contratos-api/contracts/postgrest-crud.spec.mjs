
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

test('CRUD /kitchen_units - valida POST, GET, PATCH e DELETE', async () => {
  const uniqueId = randomUUID();
  const unitId = `qa5-api-${uniqueId}`;

  const originalName = `Unidade QA ${uniqueId}`;
  const updatedName = `Unidade QA Atualizada ${uniqueId}`;

  const newUnit = {
    id: unitId,
    name: originalName,
    code: `QA-${uniqueId}`,
    type: 'industrial',
    address: 'Endereço temporário para teste',
    manager_name: 'Responsável QA',
    contact_email: `qa-${uniqueId}@example.com`,
    average_pax_per_day: 100,
    contract_price_per_pax: 15.50,
  };

  let created = false;

  try {
    // POST: cria o registro temporário.
    const postResponse = await api.post('kitchen_units', {
      data: newUnit,
      headers: {
        Prefer: 'return=representation',
      },
    });

    const postBody = await postResponse.text();

    assert.equal(
      postResponse.status(),
      201,
      `POST: esperado HTTP 201, recebido ${postResponse.status()}: ${postBody}`
    );

    const postData = JSON.parse(postBody);

    assert.ok(Array.isArray(postData));
    assert.equal(postData.length, 1);
    assert.equal(postData[0].id, unitId);
    assert.equal(postData[0].name, originalName);

    created = true;

    console.log('POST aprovado: registro criado.');

    // GET: consulta o registro pelo ID.
    const getResponse = await api.get(
      `kitchen_units?id=eq.${encodeURIComponent(unitId)}&select=*`
    );

    const getBody = await getResponse.text();

    assert.equal(
      getResponse.status(),
      200,
      `GET: esperado HTTP 200, recebido ${getResponse.status()}: ${getBody}`
    );

    const getData = JSON.parse(getBody);

    assert.ok(Array.isArray(getData));
    assert.equal(getData.length, 1);
    assert.equal(getData[0].id, unitId);
    assert.equal(getData[0].name, originalName);

    console.log('GET aprovado: registro encontrado.');

    // PATCH: atualiza o nome do registro.
    const patchResponse = await api.patch(
      `kitchen_units?id=eq.${encodeURIComponent(unitId)}`,
      {
        data: {
          name: updatedName,
        },
        headers: {
          Prefer: 'return=representation',
        },
      }
    );

    const patchBody = await patchResponse.text();

    assert.equal(
      patchResponse.status(),
      200,
      `PATCH: esperado HTTP 200, recebido ${patchResponse.status()}: ${patchBody}`
    );

    const patchData = JSON.parse(patchBody);

    assert.ok(Array.isArray(patchData));
    assert.equal(patchData.length, 1);
    assert.equal(patchData[0].id, unitId);
    assert.equal(patchData[0].name, updatedName);

    console.log('PATCH aprovado: registro atualizado.');

    // GET novamente: confirma que a atualização foi persistida.
    const verifyResponse = await api.get(
      `kitchen_units?id=eq.${encodeURIComponent(unitId)}&select=*`
    );

    const verifyBody = await verifyResponse.text();

    assert.equal(
      verifyResponse.status(),
      200,
      `GET de verificação: HTTP ${verifyResponse.status()}: ${verifyBody}`
    );

    const verifyData = JSON.parse(verifyBody);

    assert.equal(verifyData.length, 1);
    assert.equal(verifyData[0].name, updatedName);

    console.log('GET de verificação aprovado: atualização persistida.');
  } finally {
    // DELETE: remove o registro temporário.
    if (created) {
      const deleteResponse = await api.delete(
        `kitchen_units?id=eq.${encodeURIComponent(unitId)}`
      );

      assert.ok(
        [200, 204].includes(deleteResponse.status()),
        `DELETE: falha ao remover registro. HTTP ${deleteResponse.status()}: ${await deleteResponse.text()}`
      );

      console.log('DELETE aprovado: registro removido.');

      // GET final: confirma que o registro não existe mais.
      const finalResponse = await api.get(
        `kitchen_units?id=eq.${encodeURIComponent(unitId)}&select=id`
      );

      const finalBody = await finalResponse.text();

      assert.equal(
        finalResponse.status(),
        200,
        `GET final: HTTP ${finalResponse.status()}: ${finalBody}`
      );

      const finalData = JSON.parse(finalBody);

      assert.equal(
        finalData.length,
        0,
        'O registro deveria ter sido removido.'
      );

      console.log('GET final aprovado: registro não encontrado.');
    }
  }
});

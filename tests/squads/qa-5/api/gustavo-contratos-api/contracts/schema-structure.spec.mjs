
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createApiClient } from '../helpers/api-client.mjs';

// Lê o schema oficial do projeto.
const schema = await readFile('supabase/schema.sql', 'utf8');

const tables = [];

// Identifica as tabelas declaradas no schema SQL.
const tableRegex =
  /CREATE TABLE IF NOT EXISTS (\w+)\s*\(([\s\S]*?)\n\);/g;

for (const match of schema.matchAll(tableRegex)) {
  const [, tableName, definition] = match;
  const columns = [];

  for (const line of definition.split('\n')) {
    const columnMatch = line.trim().match(
      /^([a-zA-Z_]\w*)\s+(TEXT\[\]|TIMESTAMPTZ|JSONB|NUMERIC|INTEGER|BOOLEAN|TEXT)(?=\s|$)/i
    );

    if (!columnMatch) continue;

    const [, name, rawType] = columnMatch;
    const type = rawType.toUpperCase();

    columns.push({
      name,
      type,
      required: /\bNOT NULL\b|\bPRIMARY KEY\b/i.test(line),
    });
  }

  tables.push({
    tableName,
    columns,
  });
}

// Valida os tipos de dados retornados pela API.
function validateType(value, type) {
  if (value === null) return true;

  switch (type) {
    case 'TEXT':
    case 'TIMESTAMPTZ':
      return typeof value === 'string';

    case 'NUMERIC':
      return typeof value === 'number' && Number.isFinite(value);

    case 'INTEGER':
      return Number.isInteger(value);

    case 'BOOLEAN':
      return typeof value === 'boolean';

    case 'TEXT[]':
      return (
        Array.isArray(value) &&
        value.every(item => typeof item === 'string')
      );

    case 'JSONB':
      // JSONB aceita qualquer valor JSON válido.
      return true;

    default:
      return false;
  }
}

let api;

// Inicializa o cliente antes dos testes.
before(async () => {
  api = await createApiClient();
});

// Encerra o cliente depois dos testes.
after(async () => {
  await api?.dispose();
});

// Confere se o schema possui as 15 tabelas esperadas.
test('Schema deve conter as 15 tabelas esperadas', () => {
  assert.equal(
    tables.length,
    15,
    `Esperadas 15 tabelas, encontradas ${tables.length}.`
  );

  const tableNames = tables.map(table => table.tableName);

  assert.equal(
    new Set(tableNames).size,
    15,
    'Existem nomes de tabelas duplicados no schema.'
  );
});

// Valida os campos, a obrigatoriedade e os tipos de cada tabela.
for (const { tableName, columns } of tables) {
  test(
    `GET /${tableName} - valida campos, obrigatoriedade e tipos`,
    async () => {
      assert.ok(
        columns.length > 0,
        `Nenhuma coluna foi identificada em ${tableName}.`
      );

      const response = await api.get(
        `${tableName}?select=*&limit=1`
      );

      const body = await response.text();

      assert.equal(
        response.status(),
        200,
        `Tabela ${tableName}: HTTP ${response.status()} - ${body}`
      );

      let data;

      try {
        data = JSON.parse(body);
      } catch {
        assert.fail(
          `A resposta de ${tableName} não contém JSON válido: ${body}`
        );
      }

      assert.ok(
        Array.isArray(data),
        `A resposta de ${tableName} deveria ser uma lista JSON.`
      );

      // Sem registros, não é possível validar os campos retornados.
      if (data.length === 0) {
        console.log(
          `[COBERTURA PARCIAL] ${tableName}: sem registros para validar campos e tipos.`
        );
        return;
      }

      const record = data[0];

      for (const column of columns) {
        assert.ok(
          Object.hasOwn(record, column.name),
          `Campo "${column.name}" não encontrado em ${tableName}.`
        );

        const value = record[column.name];

        if (column.required) {
          assert.notEqual(
            value,
            null,
            `Campo obrigatório "${column.name}" está nulo em ${tableName}.`
          );
        }

        assert.ok(
          validateType(value, column.type),
          `Campo "${column.name}" em ${tableName}: esperado ${column.type}, recebido ${typeof value}.`
        );
      }
    }
  );
}

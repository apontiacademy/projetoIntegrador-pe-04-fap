# Cobertura de testes Unit e API — QA-5, Sprint 4 (item 3)

Responsável: Anthony · Medição em 20/12/2026 sobre a `staging` (commit `496aef1`), revalidada em 22/12 sobre a `sprint-4/qa-5/ci-gate-relatorio-final` (`58715e4`, com o `src/` idêntico) · Ambiente de API: HML (`jwieztnmxcylgpphpqeo`)

Este documento alimenta o `RELATORIO_QUALIDADE.md` (Integrante 5) e o CI Gate (Integrante 2). Ele traz:
- a cobertura por módulo;
- a lista do que a API cobre;
- os achados para a Matriz de Bugs;
- o trecho de CI para publicar a cobertura.

---

## 1. Resumo

| Camada | Resultado | Situação |
|---|---|---|
| Unit (Vitest) | 21 arquivos · **330 passam** · 6 falhas conhecidas (`it.fails`) · 3 dúvidas (`it.todo`) | 🟢 verde |
| API somente leitura: contratos GET do Gustavo (`node --test`) | **29/29** (14 tabelas e o schema; a `app_users` ficou de fora de propósito, ver 5.3) | 🟢 verde |
| API somente leitura: contrato de segurança `app_users` | 2 passam · 2 pendências conhecidas (QA5-ANT-01) | 🟢 verde, com pendência registrada |
| API: `supabase-contracts.spec.ts` (Playwright, projeto `api-contracts`) | **1/15 GET passam** | 🔴 vermelho: problema no teste, não no produto (ver 5.3) |
| API com escrita no HML (CRUD e negativos em `kitchen_units`, upsert do heartbeat) | não executada | ⛔ fora do escopo: a QA Leader liberou **só leitura** no HML e pediu para evitar PRD (20/12) |

**Cobertura unitária de `src/`:** de **5,13% para 8,81%** das linhas.

Esse número total é baixo de propósito. `src/components`, `src/hooks` e `src/App.tsx` são telas React, cobertas pelo E2E (Integrante 4). Por isso a leitura correta é **por módulo** (seção 3). Os 5 módulos de regra que estavam em 0% passaram a ter de 85% a 100% das linhas cobertas.

**Achados:** 11 (QA5-ANT-01 a 11).
- 1 crítico, confirmado no HML: a chave pública lê `pin` e `password_hash` dos usuários.
- 5 de severidade alta e 4 de média.
- 1 de baixa, que é uma dúvida.

---

## 2. Como reproduzir

Na raiz do repositório:

```powershell
npm ci
npm i --no-save @vitest/coverage-v8@5.1.2
npx vitest run --config tests/squads/qa-5/vitest.config.ts --coverage.enabled --coverage.provider=v8 "--coverage.include=src/**/*.{ts,tsx}" --coverage.reporter=text-summary --coverage.reporter=html "--coverage.reportsDirectory=$env:TEMP\coverage-qa-5"
```

- O `--no-save` instala o provedor de cobertura **sem alterar** `package.json` nem `package-lock.json`.
- As opções de cobertura vão pela linha de comando, então a `vitest.config.ts` da squad continua intocada.

Para os contratos de API somente leitura, coloque `SUPABASE_HML_URL` e `SUPABASE_HML_ANON_KEY` no `tests/squads/qa-5/.env.local`, que fica fora do Git:
- `SUPABASE_HML_URL=https://jwieztnmxcylgpphpqeo.supabase.co`
- `SUPABASE_HML_ANON_KEY`: é a chave **pública** (`anon`) do HML, a mesma que o app usa no navegador. Ela já está no código, como `DEFAULT_HML_KEY` em `src/services/supabaseClient.ts`, linha 10.

```powershell
node --env-file=tests/squads/qa-5/.env.local --test tests/squads/qa-5/api/anthony-seguranca-api/exposicao-app-users.spec.mjs
node --env-file=tests/squads/qa-5/.env.local --test "--test-name-pattern=GET /(?!app_users)|Schema deve conter" tests/squads/qa-5/api/gustavo-contratos-api/contracts/postgrest-contracts.spec.mjs tests/squads/qa-5/api/gustavo-contratos-api/contracts/schema-structure.spec.mjs
```

Por que esse filtro, e não `--test-skip-pattern=app_users` ou `^(?!.*app_users)`:
- o `--test-skip-pattern` só existe a partir do Node 22, e o CI da squad usa Node 20;
- ele também tira o meu contrato de segurança, cujo nome tem "app_users";
- um lookahead "puro" não filtra nada, porque o Node também compara o padrão com o caminho do arquivo e, quando o arquivo casa, roda todos os testes dele.

---

## 3. Cobertura unitária por módulo

### 3.1 Por arquivo (só os arquivos com alguma cobertura)

| Módulo | Linhas antes | Linhas depois | Branches antes | Branches depois | Suítes |
|---|---|---|---|---|---|
| `src/data/permissionsData.ts` (RBAC) | 0% (0/3) | **100%** (3/3) | 0% (0/21) | **100%** (21/21) | anthony-cobertura |
| `src/utils/systemBackup.ts` | 0% (0/37) | **100%** (37/37) | 0% (0/13) | **92,3%** (12/13) | anthony-cobertura |
| `src/config/environment.ts` | 0% (0/15) | **100%** (15/15) | 0% (0/17) | **94,1%** (16/17) | anthony-cobertura |
| `src/utils/money.ts` | 0% (0/2) | **100%** (2/2) | — | — | anthony-cobertura |
| `src/services/authService.ts` | 0% (0/119) | **85,7%** (102/119) | 0% (0/89) | **86,5%** (77/89) | anthony-cobertura |
| `src/domain/pricingStrategy.ts` | 100% (32/32) | 100% | 93,8% (15/16) | 93,8% | kalleby |
| `src/utils/menuMath.ts` | 97,2% (35/36) | 97,2% | 79,4% (27/34) | 79,4% | carla, kalleby |
| `src/utils/recipeMath.ts` | 85,7% (6/7) | 85,7% | 100% (6/6) | 100% | gustavo, pauloluz |
| `src/utils/nfeXmlParser.ts` | 80,8% (80/99) | 80,8% | 51,2% (64/125) | 51,2% | gustavo |
| `src/domain/stockRules.ts` | 64,2% (52/81) | 64,2% | 64,0% (55/86) | 64,0% | anthony-pvps, kalleby, pauloluz, gustavo |
| `src/components/kiosk/kioskUtils.ts` | 24,6% (17/69) | 24,6% | 24,4% (21/86) | 24,4% | kalleby |

### 3.2 Por pasta (linhas)

| Pasta | Antes | Depois | Quem cobre |
|---|---|---|---|
| `src/domain` | 74,3% (84/113) | 74,3% | Unit |
| `src/utils` | 19,2% (121/630) | **25,4%** (160/630) | Unit (`pdfExport` e `csvExport` seguem em 0%) |
| `src/config` | 0% (0/15) | **100%** (15/15) | Unit |
| `src/services` | 0% (0/515) | **19,8%** (102/515) | Unit para `authService`; `databaseService` é coberto pela API e pelo E2E |
| `src/data` | 0% (0/36) | 8,3% (3/36) | O resto são dados de exemplo (seed), sem lógica |
| `src/components` | 0,7% (17/2344) | 0,7% | E2E |
| `src/hooks` | 0% (0/273) | 0% | E2E |
| `src/` raiz (`App.tsx`) | 0% (0/397) | 0% | E2E |
| **Total `src/`** | **5,13%** (222/4323) | **8,81%** (381/4323) | |

**Próximas lacunas da camada unitária:**
- `stockRules` (64%);
- `kioskUtils` (25%, fora a função `isTemperatureCompliant`);
- os caminhos de erro do `nfeXmlParser` (51% dos branches).

---

## 4. Rastreabilidade: requisitos do SRS × testes unitários

| Requisito (SRS v5.0) | Função | Suítes que cobrem |
|---|---|---|
| RF-003 Termometria quente/fria | `isTemperatureCompliant` | kalleby-rdc216-margem |
| RF-004 PIN de 4 dígitos, bloqueio de Master Admin, cooldown de 60 s | `loginWithPin` | **anthony-cobertura** (`login-pin.test.ts`) |
| RF-005 FC e FCoc | `computeFC`, `computeCookingFactor` | gustavo-acougue, pauloluz-regras-negocio |
| RF-006 Semáforo de margem e CMV | `getMarginColor`, `getCmvColor` | kalleby-rdc216-margem, carla-backoffice |
| RF-007 Deduplicação do custo do dia | `calculateDayCost` | carla-backoffice, kalleby-rdc216-margem |
| RF-008 Prioridade do status sanitário | `determineStockStatus`, `isExpiringSoon` | anthony-estoque-pvps, kalleby-rdc216-margem |
| RF-009 Baixa automática PVPS | `consumeStockPVPS` | anthony-estoque-pvps, kalleby, pauloluz-regras-negocio |
| RF-012 Precificação RealGrossMargin | `RealGrossMarginStrategy` | kalleby-rdc216-margem |
| RF-014 Modo Cubas GN | `calculateGastronormWeight` | pauloluz-d1-cubas, kalleby |
| RF-015 Beneficiamento de proteínas | `calculateProteinYield` | gustavo-acougue, kalleby, pauloluz-regras-negocio |
| RF-016 Pendência de compra e XML NF-e | `computePendingQuantity`, `parseNfeXmlToIngredients` | pauloluz-d1-cubas, kalleby, gustavo-acougue |
| Seção 2: Matriz RBAC (7 perfis) | `getRoleCapabilities`, `defaultRolePermissions` | **anthony-cobertura** (`permissoes-rbac.test.ts`) |

Todas as 12 funções do escopo unitário oficial (Sprint 1) e as regras de segurança RF-004 e RBAC têm teste.

---

## 5. O que a API cobre

### 5.1 Contrato do Swagger × testes da QA-5

Legenda: ✅ coberto · ❌ não coberto · — fora do contrato

| Tabela | GET | POST | PATCH |
|---|---|---|---|
| `kitchen_units` | ✅ | ✅ CRUD e 5 negativos | ✅ CRUD e 4 negativos |
| `ingredients` | ✅ | ❌ | ❌ |
| `technical_sheets` | ✅ | ❌ | — |
| `daily_menu_plans` | ✅ | ❌ | — |
| `waste_records` | ✅ | ❌ **prioridade do SRS** | — |
| `hot_box_deliveries` | ✅ | ❌ | — |
| `proposal_quotes` | ✅ | ❌ | — |
| `tenant_configs` | ✅ | — | ❌ |
| `app_users` | ✅ e contrato de segurança | — | — |
| `temperature_logs` | ✅ | ❌ **prioridade do SRS** | — |
| `stock_movements` | ✅ | ❌ **prioridade do SRS** | — |
| `kds_dish_status` | ✅ | ❌ **prioridade do SRS** | — |
| `system_heartbeat` | ✅ | ✅ upsert com `Prefer: merge-duplicates` | — |
| `protein_processing_logs` | ✅ | ❌ | — |
| `stock_requisitions` | ✅ | ❌ | — |
| **Total** | **15/15** | **2/13** | **1/3** |

O contrato oficial tem **31 operações**, e 18 delas têm teste (**58%**).

- **Fora do contrato:** o Swagger não documenta DELETE, mas os testes `postgrest-crud` e `postgrest-delete-negative` fazem DELETE em `kitchen_units` só com a chave `anon` e esperam sucesso. A API aceita uma operação que o contrato não prevê (ver QA5-ANT-01).
- **Maior lacuna:** 4 dos 5 POSTs que o SRS destaca não têm teste: `waste_records`, `temperature_logs`, `stock_movements` e `kds_dish_status`. Como a QA Leader liberou **só leitura** no HML (D-04), eles não podem ser cobertos no HML compartilhado. O caminho está na recomendação 9.

### 5.2 O que cada suíte de API verifica

Decisão da QA Leader (20/12): no HML, só leitura; o PRD fica de fora. Por isso as suítes marcadas com **Sim** não rodam nesta entrega nem no CI.

| Suíte | Verifica | Grava no HML? |
|---|---|---|
| `gustavo-contratos-api/contracts/postgrest-contracts.spec.mjs` | GET em 15 tabelas: status 200 e resposta em lista | Não |
| `gustavo-contratos-api/contracts/schema-structure.spec.mjs` | 15 tabelas do `supabase/schema.sql`, campos, obrigatoriedade e tipos | Não |
| `gustavo-contratos-api/contracts/postgrest-crud.spec.mjs` | POST, GET, PATCH e DELETE em `kitchen_units` | **Sim** |
| `gustavo-contratos-api/contracts/postgrest-negative.spec.mjs` | POST inválido em `kitchen_units` (obrigatórios, enums, tipo, ID duplicado) | **Sim** |
| `gustavo-contratos-api/contracts/postgrest-patch-negative.spec.mjs` | PATCH inválido em `kitchen_units` | **Sim** |
| `gustavo-contratos-api/contracts/postgrest-delete-negative.spec.mjs` | DELETE existente e inexistente em `kitchen_units` | **Sim** |
| `supabase-contracts.spec.ts` (Playwright) | GET com projeção, `content-type`, `content-range` e tipos; POST upsert em `system_heartbeat` | Sim (só o heartbeat) |
| `anthony-seguranca-api/exposicao-app-users.spec.mjs` | Projeção segura da `app_users` e as colunas `pin`/`password_hash` protegidas | Não (consultas com `limit=0`) |

### 5.3 Resultado da execução (20/12, HML, só leitura)

- **Contratos GET do Gustavo: 29/29 ✅.**
  - Rodei com o filtro `--test-name-pattern=GET /(?!app_users)|Schema deve conter` (seção 2), porque esses dois arquivos fazem `select=*` na `app_users`. Isso traria `pin` e `password_hash` para o processo de teste.
  - O `schema-structure` **exige** essas colunas no retorno. Quando o QA5-ANT-01 for corrigido, ele vai quebrar e precisa passar a projetar só as colunas públicas.
- **`supabase-contracts.spec.ts`: 1/15 ✅, 14 ❌.**
  - O teste envia `Prefer: count=exact` com `limit=1` e exige HTTP 200. Quando a tabela tem mais de uma linha, o PostgREST responde **206 Partial Content**, que é o comportamento padrão dele.
  - Conferi: `tenant_configs` (1 linha) responde 200 e `kitchen_units` (3 linhas) responde 206.
  - **Sugestão ao autor:** aceitar 200 ou 206, por exemplo com `expect([200, 206]).toContain(response.status())`. Arquivo de outro integrante, não alterado nesta entrega.
- **Contrato de segurança da `app_users`:**
  - ✅ a projeção segura responde 200;
  - ✅ o controle (coluna inexistente) responde 400;
  - ⚠️ as colunas `pin` e `password_hash` respondem **200** com a chave pública: pendência QA5-ANT-01.

---

## 6. Achados para a Matriz de Bugs (Integrante 5)

A severidade é uma proposta e quem decide é a QA Leader.
- **Divergência:** o código contradiz o SRS, o teste afirma o SRS e hoje falha (`it.fails`).
- **Risco:** comportamento sem regra no SRS que expõe o sistema; o teste prova que ele existe.

| ID | Módulo | Título | Severidade | Passos | Esperado × Obtido | Evidência | Spec que cobre |
|---|---|---|---|---|---|---|---|
| QA5-ANT-01 | Segurança / API | A chave pública (`anon`) lê e grava as 15 tabelas; a `app_users` expõe `pin` e `password_hash` | **Crítica** | `GET /rest/v1/app_users?select=pin,password_hash&limit=0` com a chave `anon` que vai para o navegador | Esperado 401/403 × obtido **200** (o controle com coluna inexistente dá 400) | `supabase/schema.sql:320-362` (as 15 políticas são `FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)`; a escrita vem dessa política e não foi testada nesta entrega); a chave `anon` fica no código (`src/services/supabaseClient.ts:10`); consulta no HML em 20/12 sem leitura de dados | `api/anthony-seguranca-api/exposicao-app-users.spec.mjs` |
| QA5-ANT-02 | Autenticação | Usuário do banco sem `password_hash` entra com qualquer senha | Alta | Login por e-mail de um usuário da `app_users` com `password_hash` nulo, digitando uma senha qualquer | Esperado: recusa × obtido: login aceito | `src/services/authService.ts:77` | `unit/anthony-cobertura-unit/login-email.test.ts` [RISCO] |
| QA5-ANT-03 | Autenticação | Senha gravada em texto puro na coluna `password_hash` e comparada no navegador | Alta | Cadastrar um usuário e ver o que é enviado ao banco | Esperado: hash, comparado no servidor × obtido: a senha original. Somado ao ANT-01, qualquer pessoa lê as senhas | `src/services/authService.ts:221` e `:77` | `login-email.test.ts` [RISCO] |
| QA5-ANT-04 | Autorização | E-mail com "cesic" vira Master Admin | Alta | Usuário da `app_users` com e-mail contendo "cesic" faz login | Esperado: só contas autorizadas pelo Tech Lead × obtido: `isMasterAdmin` verdadeiro e acesso ao painel SaaS. Somado ao ANT-01 (a chave `anon` grava na `app_users`), permite escalar privilégio | `src/services/authService.ts:88` | `login-email.test.ts` [RISCO] |
| QA5-ANT-05 | KDS / PIN | O bloqueio de 60 s some ao abrir outra aba | Média | 5 PINs errados, abrir o Lab numa aba nova e digitar o PIN correto | Esperado: bloqueio mantido × obtido: entra. O contador fica no `sessionStorage`, que é separado por aba | `src/services/authService.ts:134-167` · cenário `@bug-candidato` em `login-pin.feature` | `login-pin.test.ts` (`it.fails`) |
| QA5-ANT-06 | RBAC | Nutricionista vê valores em R$ | Alta | Comparar a matriz do SRS com `defaultRolePermissions.nutricionista` | SRS "Não" × código `verCustosFinanceiros: true` | `src/data/permissionsData.ts:76` (o comentário indica decisão intencional) · `rbac-matriz.feature` `@bug-candidato` | `permissoes-rbac.test.ts` (`it.fails`) |
| QA5-ANT-07 | RBAC | Nutricionista acessa Estoque, Lotes PVPS e Kardex | Média | Idem | SRS "Não" × código `comprasEstoque: true` | `src/data/permissionsData.ts:69` | `permissoes-rbac.test.ts` (`it.fails`) |
| QA5-ANT-08 | RBAC | Nutricionista acessa Orçamentos e Eventos | Média | Idem | SRS "Hot Box" (sem Eventos) × código `orcamentosEventos: true` | `src/data/permissionsData.ts:71` | `permissoes-rbac.test.ts` (`it.fails`) |
| QA5-ANT-09 | RBAC | Flags dos perfis de chão divergem do SRS, sem efeito na tela (dúvida) | Baixa | Comparar a matriz com as flags de cozinheiro e atendente | Cozinheiro com Hot Box (SRS "Não") · atendente sem Balança (SRS "Sim (kg)") · atendente com Hot Box (o SRS se contradiz) | `src/data/permissionsData.ts:85, 122, 124` · `src/App.tsx:295` (perfis de chão vão direto ao KDS) | `permissoes-rbac.test.ts` (`it.todo`) |
| QA5-ANT-10 | RBAC | Perfil ausente no mapa de permissões herda as permissões do admin (falha aberta) | Média | Mapa de permissões salvo sem a entrada de um perfil, por exemplo o cozinheiro | Esperado: nenhuma permissão × obtido: cozinheiro com `canViewFinancials` verdadeiro | `src/data/permissionsData.ts:22` · `src/App.tsx:714` | `permissoes-rbac.test.ts` [RISCO] |
| QA5-ANT-11 | Backup | O backup sai sem os dados do app e o restore grava onde o app não lê | Alta | Usar o app normalmente e gerar o backup em Permissões; depois restaurar um arquivo | Esperado: backup com os cadastros e restore visível no app × obtido: o backup lê `gastrocore_<chave>`, mas o app grava `gastrocore_hml_<chave>` / `gastrocore_dev_<chave>` | `src/utils/systemBackup.ts:37, 96` × `src/App.tsx:98, 107` · falta confirmar na tela do Lab | `backup-restore.test.ts` (2× `it.fails`) |

---

## 7. Dúvidas abertas

| ID | Dúvida | Onde |
|---|---|---|
| D-01 | O SRS fala em "PIN de 4 dígitos", mas o código só recusa menos de 4. Um PIN de 5 dígitos conta como tentativa errada. A tela limita o teclado a 4. O serviço deve validar o formato? | `login-pin.test.ts` |
| D-02 | As divergências da nutricionista (ANT-06 a 08) têm comentários no código justificando a escolha. O que vale: o SRS ou o código? | `permissoes-rbac.test.ts` |
| D-03 | As flags dos perfis de chão devem espelhar o SRS, mesmo sem efeito na tela? O atendente tem Hot Box ou não (seção 1 × seção 2 do SRS)? | ANT-09 |
| D-04 | As suítes de API que gravam em `kitchen_units` podem rodar no HML compartilhado e no CI? **Respondida (QA Leader, 20/12): só leitura no HML; evitar o PRD.** | seções 5.2 e 8 |

---

## 8. Trecho para o CI Gate (Integrante 2)

Sugestão para o job `unit` do `.github/workflows/qa-5-ci.yml`, a ser colocado depois do `npm ci`. Use a mesma versão de `actions/*` que o resto do workflow. A instalação com `--no-save` depende do aval da QA Leader.

```yaml
      - name: Testes unitários com cobertura
        run: |
          npm i --no-save @vitest/coverage-v8@5.1.2
          npx vitest run --config tests/squads/qa-5/vitest.config.ts \
            --coverage.enabled --coverage.provider=v8 \
            "--coverage.include=src/**/*.{ts,tsx}" \
            --coverage.reporter=text-summary --coverage.reporter=json-summary --coverage.reporter=html \
            --coverage.reportsDirectory=coverage-qa-5

      - name: Resumo da cobertura no Job Summary
        if: always()
        run: >-
          node -e "const t=require('./coverage-qa-5/coverage-summary.json').total;const l=['### Cobertura unitaria (src/)','','| Metrica | Cobertura |','|---|---|'];for(const k of ['lines','branches','functions','statements'])l.push('| '+k+' | '+t[k].pct+'% ('+t[k].covered+'/'+t[k].total+') |');console.log(l.join('\n'))"
          >> "$GITHUB_STEP_SUMMARY"

      - name: Publicar relatório de cobertura
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: coverage-unit
          path: coverage-qa-5
          retention-days: 7
```

No job `api`, rodar **só as suítes de leitura**, conforme a D-04:

```yaml
      - name: Contratos de API somente leitura (HML), sem select=* na app_users
        env:
          SUPABASE_HML_URL: ${{ secrets.SUPABASE_HML_URL }}
          SUPABASE_HML_ANON_KEY: ${{ secrets.SUPABASE_HML_ANON_KEY }}
        run: >-
          node --test
          "--test-name-pattern=GET /(?!app_users)|Schema deve conter"
          tests/squads/qa-5/api/gustavo-contratos-api/contracts/postgrest-contracts.spec.mjs
          tests/squads/qa-5/api/gustavo-contratos-api/contracts/schema-structure.spec.mjs

      - name: Contrato de segurança da app_users (HML, limit=0)
        if: always()
        env:
          SUPABASE_HML_URL: ${{ secrets.SUPABASE_HML_URL }}
          SUPABASE_HML_ANON_KEY: ${{ secrets.SUPABASE_HML_ANON_KEY }}
        run: node --test tests/squads/qa-5/api/anthony-seguranca-api/exposicao-app-users.spec.mjs
```

Resultado esperado: 29/29 no primeiro passo; 2 passam e 2 `todo` (QA5-ANT-01) no segundo, com código de saída 0. O filtro do primeiro passo funciona no Node 20 (ver seção 2).

- **Secrets:** os valores são a URL do HML e a chave pública `anon`, a mesma que já está no código em `src/services/supabaseClient.ts:10` (`DEFAULT_HML_KEY`). Não é segredo novo. Quem cadastra em *Settings → Secrets and variables → Actions* é um admin do repositório.
- **Atenção ao rascunho `tests/squads/qa-5/ci/qa-5-gate.yml`:**
  - a linha 60 roda `contracts/*.spec.mjs`, e esse glob inclui as 4 suítes que gravam em `kitchen_units`;
  - a linha 65 roda o projeto `api-contracts` inteiro, que inclui o POST upsert em `system_heartbeat`. Para manter só leitura, filtrar com `--grep "GET /"`. Não use `--grep-invert "POST"`: a palavra "PostgREST" no título do `describe` faz o filtro descartar todos os testes.

---

## 9. Recomendações

1. **(Crítica, ANT-01)** Trocar as políticas `USING (true)` para `anon` por políticas por papel. Retirar da chave `anon` a leitura de `pin` e `password_hash`, ou levar a autenticação para o servidor (Supabase Auth ou uma função RPC que compara a senha no banco e nunca devolve o hash).
2. **(ANT-02 e 03)** Guardar só o hash da senha (bcrypt ou argon2), gerado e comparado no servidor. Usuário sem senha cadastrada não deve autenticar.
3. **(ANT-04)** Definir Master Admin por um campo no banco, controlado pelo servidor, e não pelo texto do e-mail.
4. **(ANT-05)** Manter o contador de tentativas de PIN no servidor, ou ao menos no `localStorage`, que é compartilhado entre abas.
5. **(ANT-06 a 09)** A QA Leader e o Tech Lead decidem entre SRS e código para a matriz. Depois, ajustar o lado perdedor e trocar o `it.fails` pelo `it`.
6. **(ANT-10)** Fazer a permissão falhar fechada: um perfil fora do mapa não recebe nenhuma permissão.
7. **(ANT-11)** Usar `getStorageKey(key)` no backup e no restore, igual ao `App.tsx`, e validar o conteúdo do arquivo antes de restaurar. O módulo `permissions` também é restaurado, então um arquivo editado pode alterar o RBAC.
8. **Suítes de API:**
   - aceitar 206 no `supabase-contracts.spec.ts`;
   - trocar o `select=*` da `app_users` pela projeção segura do Swagger em `postgrest-contracts.spec.mjs:37` e `schema-structure.spec.mjs:116`;
   - deixar fora do CI as suítes que gravam no HML (D-04).
9. **Lacuna de API:** os POSTs priorizados no SRS (`waste_records`, `temperature_logs`, `stock_movements`, `kds_dish_status`) não podem ser cobertos no HML compartilhado, que é só leitura. O caminho é um banco descartável, por exemplo um Supabase local (`supabase start`) ou um projeto efêmero criado no CI a partir do `supabase/schema.sql`, com IDs de teste exclusivos e limpeza ao final. O HML já tem resíduos de testes anteriores, por exemplo um insumo com saldo de 4.999.999.185 kg.

---

## 10. Arquivos desta entrega

| Arquivo | Testes | Técnica |
|---|---|---|
| `unit/anthony-cobertura-unit/permissoes-rbac.test.ts` | 114 passam · 3 `it.fails` · 3 `it.todo` | Tabela de decisão: 7 perfis × módulos do SRS |
| `unit/anthony-cobertura-unit/login-pin.test.ts` | 22 passam · 1 `it.fails` | Valor-limite: 3/4/5 caracteres, 4/5 erros, 59,999/60 s, com relógio simulado |
| `unit/anthony-cobertura-unit/login-email.test.ts` | 19 passam | Partição de equivalência e valor-limite, com o Supabase simulado (sem rede) |
| `unit/anthony-cobertura-unit/backup-restore.test.ts` | 14 passam · 2 `it.fails` | Partição dos arquivos de entrada e teste de ida e volta |
| `unit/anthony-cobertura-unit/ambiente-e-moeda.test.ts` | 20 passam | Partição de equivalência: variável de ambiente, hostname e porta |
| `api/anthony-seguranca-api/exposicao-app-users.spec.mjs` | 2 passam · 2 `todo` | Contrato com controle positivo e negativo (`limit=0`, sem ler dados) |

**Contraprova:** cada `it.fails` foi rodado como `it` comum. Os 6 falharam pela comparação de valores (por exemplo, `expected true to be false`), e nenhum por erro de código no teste.

Usuários, senhas e PINs usados nos testes unitários são fictícios (mocks). Nenhuma credencial real fica no repositório.

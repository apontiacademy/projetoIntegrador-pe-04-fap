# Squad QA-4 — Suite Unificada & CI Gate (Sprints 1 a 4)

Este pacote entrega a estrutura completa e unificada do **Squad QA-4** para o **GastroCore ERP v0.4.0**, cobrindo toda a piramide de testes (`gherkin/`, `unit/`, `api/`, `e2e/`), o workflow de CI Gate (`.github/workflows/qa-4-ci.yml`) e os artefatos executivos da **Sprint 4** (`reports/MATRIZ_BUGS_QA4.md` e `reports/RELATORIO_EXECUTIVO_QUALIDADE_QA4.md`).

## Estrutura de Pastas
- `tests/squads/qa-4/gherkin/`: Especificacao BDD em Portugues dos fluxos regressivos.
- `tests/squads/qa-4/unit/` + `vitest.config.ts`: Testes unitarios das regras puras (`recipeMath`, `menuMath`, `stockRules`, `pricingStrategy`, `kioskUtils`).
- `tests/squads/qa-4/api/`: Contratos PostgREST das **15 tabelas** do schema v0.4.0 no padrao **AAR** (`Arrange, Act, Assert, Teardown`), projecao segura em `/app_users` e caso negativo de constraint.
- `tests/squads/qa-4/e2e/`: Regressao E2E Desktop (`1366x820`) e Mobile (`390x844`) usando `fixtures/auth.fixture.ts`, `pages/CheckoutPage.ts` (POM puro sem `expect`), `masses/checkout.mass.ts`, zero `waitForTimeout` e `test.fail()` estrategico.
- `tests/squads/qa-4/reports/`: Matriz de Bugs e Relatorio Executivo de Qualidade para o Demo Day.
- `.github/workflows/qa-4-ci.yml`: Pipeline automatizado de PR para `staging` unificando **Vitest + API + E2E**.

## Execucao Local (Sem Erro)
1. Copie `tests/squads/qa-4/.env.example` para `.env.local` na raiz do repositorio e preencha suas credenciais localmente (nunca commite `.env.local`).
2. Rode cada camada ou toda a piramide:
   ```bash
   # 1. Testes Unitarios (Vitest)
   npx vitest run --config tests/squads/qa-4/vitest.config.ts

   # 2. Testes API PostgREST + E2E (Playwright)
   npx playwright test --config tests/squads/qa-4/playwright.config.ts
   ```

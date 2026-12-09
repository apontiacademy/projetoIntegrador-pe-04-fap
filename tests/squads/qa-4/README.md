# Squad QA-4 — Sprint 3 (Casos Negativos, RBAC/PIN, RDC 216 & Responsividade)

Este pacote estrutura a **Sprint 3** do **Squad QA-4** para o **GastroCore ERP v0.4.0** dentro da pasta exclusiva `tests/squads/qa-4/`.

## Estrutura Criada

- `playwright.config.ts`: Configuracao Playwright (ESM) com leitura segura de `.env.local` / `.env` (sem sobrescrever com valores vazios e sem expor segredos) e projetos API, E2E Desktop e Mobile (`390x844`).
- `.env.example`: Variaveis de ambiente esperadas (nenhuma senha, PIN, token ou chave real e versionada).
- `fixtures/auth.fixture.ts`: Fixture tipada de autenticacao (e-mail/senha Backoffice e PIN KDS), contexto PostgREST (`restContext`) e Page Objects.
- `pages/AuthAndShellPage.ts`, `pages/KdsAndThermalPage.ts`, `pages/CheckoutPage.ts`: Page Object Model (POM) puro sem assercoes `expect` dentro das classes de pagina.
- `masses/sprint3.mass.ts` e `masses/checkout.mass.ts`: Massas tipadas para cenarios de termometria (`4.0 C` vs `8.0 C`, Hot Box), fila KDS (`a_iniciar -> preparando -> pronto`), Modo Cubas GN e seguranca de PIN/RBAC.
- `api/sprint3-negativos-contratos.spec.ts`: Testes de API PostgREST no padrao **AAR** (`Arrange, Act, Assert, Teardown`) com validacao de contrato JSON, projecao segura de `app_users` (sem `password_hash`) e caso negativo de validacao com `test.fail()` para divergencias conhecidas do ambiente.
- `e2e/rbac-pin-responsividade.spec.ts` e `e2e/rdc216-auditoria-despensa.spec.ts`: Testes E2E cobrindo isolamento Dual-Shell, ausencia de `R$` para perfis operacionais, bloqueio de `Master Admin` na lista rapida, fechamento com `Escape`, cooldown apos 5 erros de PIN, viewport `390x844`, termometria `4.0 C` vs `8.0 C`, fila KDS/Despensa e trava `Auditoria: Bloqueada` (com uso estrategico de `test.fail()` e zero `waitForTimeout`).

## Como Executar

1. Garanta seu `.env.local` preenchido localmente na raiz do repositorio (nunca versionado).
2. Execute a suite da Sprint 3:
   ```bash
   npx playwright test --config tests/squads/qa-4/playwright.config.ts
   ```
3. Envie alteracoes apenas via **Fork / Pull Request** mirando a branch `staging` a partir de branch `sprint-3/qa-4/<tema-ou-membro>`.

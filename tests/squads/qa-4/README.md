# Suíte de Qualidade — Squad QA-4 (GastroCore ERP v0.4.0)

## Escopo da Sprint 1
- **Especificação Comportamental (Gherkin):** Cobertura integral do sistema (Backoffice Light-First, KDS Chão de Fábrica Dark-First, Regras UAN/ANVISA RDC 216, Açougue/Proteínas, Requisição D-1, Kardex PVPS, Importação XML NF-e e Segurança RBAC/PIN).
- **Testes Unitários (Vitest):** Cobertura de caminhos felizes, limites de faixa/limiares (Boundary Value Analysis) e entradas inválidas/vazias/nulas para todas as regras puras de domínio e utilitários.

## Estrutura de Diretórios
```text
tests/squads/qa-4/
├── README.md
├── vitest.config.ts
├── gherkin/
│   ├── 01-backoffice-fichas-cardapio.feature
│   ├── 02-estoque-kardex-pvps-nfe.feature
│   ├── 03-acougue-requisicao-d1-cubas.feature
│   ├── 04-kds-operacao-balanca-rdc216.feature
│   └── 05-rbac-autenticacao-pin-seguranca.feature
└── unit/
    ├── recipeMath.test.ts
    ├── menuMath.test.ts
    ├── pricingStrategy.test.ts
    ├── stockRules.test.ts
    ├── nfeXmlParser.test.ts
    ├── kioskUtils.test.ts
    └── rbacPermissions.test.ts
```

## Execução Local
```bash
# Rodar suíte unitária do squad
npx vitest run --config tests/squads/qa-4/vitest.config.ts

# Validações obrigatórias antes do PR para staging
npm run lint
npm run build:hml
```

# Sprint 2 (Playwright E2E Caminhos Felizes + Contratos API PostgREST)

## Escopo da Sprint 2 (GastroCore ERP v0.4.0)
- **Camada E2E (`e2e/`):** Caminhos felizes do sistema inteiro (Backoffice + KDS) com autenticação via `auth.fixture.ts`, Page Object puro sem `expect` (`CheckoutPage.ts`), massa tipada (`checkout.mass.ts`), zero `page.waitForTimeout()` e uso estratégico de `test.fail()`.
- **Camada API (`api/`):** Validação de contratos PostgREST (`/rest/v1/*`) das tabelas do schema v0.4.0 seguindo o ciclo **AAR (Arrange, Act, Assert, Teardown)** e asserções de contrato JSON.

## Configuração Rápida (Após Clonar o Repositório)
1. Copie o arquivo modelo para a raiz do projeto como `.env.local` (ignorado pelo Git):
   ```bash
   cp tests/squads/qa-4/.env.example .env.local
   ```
2. Preencha no `.env.local` as credenciais e chaves do ambiente **HML / Lab** fornecidas pela organização do projeto (nunca use dados de produção e nunca faça commit do `.env.local`).
3. Execute a suíte diretamente (o `playwright.config.ts` carrega `.env.local` automaticamente em execução local e usa as variáveis de ambiente/Secrets quando executado no CI):
   
## Comandos Úteis
```bash
# Rodar a suite de teste
npx playwright test --config tests/squads/qa-4/playwright.config.ts

# Abrir o relatório HTML gerado
npx playwright show-report playwright-report/qa-4

# Validações obrigatórias antes do PR para staging
npm run lint
npm run build:hml
```

## Escopo da Sprint 3 (Casos Negativos, RBAC/PIN, RDC 216 & Responsividade)

Este pacote estrutura a **Sprint 3** do **Squad QA-4** para o **GastroCore ERP v0.4.0** dentro da pasta exclusiva `tests/squads/qa-4/`.

### Estrutura Criada

- `playwright.config.ts`: Configuracao Playwright (ESM) com leitura segura de `.env.local` / `.env` (sem sobrescrever com valores vazios e sem expor segredos) e projetos API, E2E Desktop e Mobile (`390x844`).
- `.env.example`: Variaveis de ambiente esperadas (nenhuma senha, PIN, token ou chave real e versionada).
- `fixtures/auth.fixture.ts`: Fixture tipada de autenticacao (e-mail/senha Backoffice e PIN KDS), contexto PostgREST (`restContext`) e Page Objects.
- `pages/AuthAndShellPage.ts`, `pages/KdsAndThermalPage.ts`, `pages/CheckoutPage.ts`: Page Object Model (POM) puro sem assercoes `expect` dentro das classes de pagina.
- `masses/sprint3.mass.ts` e `masses/checkout.mass.ts`: Massas tipadas para cenarios de termometria (`4.0 C` vs `8.0 C`, Hot Box), fila KDS (`a_iniciar -> preparando -> pronto`), Modo Cubas GN e seguranca de PIN/RBAC.
- `api/sprint3-negativos-contratos.spec.ts`: Testes de API PostgREST no padrao **AAR** (`Arrange, Act, Assert, Teardown`) com validacao de contrato JSON, projecao segura de `app_users` (sem `password_hash`) e caso negativo de validacao com `test.fail()` para divergencias conhecidas do ambiente.
- `api/wkelison-endpoints-contratos.spec.ts`: Contratos de endpoints da API e cenarios negativos adicionais (rejeicao HTTP 401 sem `apikey` ou com JWT adulterado).
- `e2e/rbac-pin-responsividade.spec.ts` e `e2e/rdc216-auditoria-despensa.spec.ts`: Testes E2E cobrindo isolamento Dual-Shell, ausencia de `R$` para perfis operacionais, bloqueio de `Master Admin` na lista rapida, fechamento com `Escape`, cooldown apos 5 erros de PIN, viewport `390x844`, termometria `4.0 C` vs `8.0 C`, fila KDS/Despensa e trava `Auditoria: Bloqueada` (com uso estrategico de `test.fail()` e zero `waitForTimeout`).

### Como Executar

1. Garanta seu `.env.local` preenchido localmente na raiz do repositorio (nunca versionado).
2. Execute a suite da Sprint 3:
   ```bash
   npx playwright test --config tests/squads/qa-4/playwright.config.ts
   ```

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
   ```bash
   npx playwright test --config tests/squads/qa-4/playwright.config.ts
   ```

## Comandos Úteis
```bash
# Rodar apenas os contratos de API PostgREST
npx playwright test --config tests/squads/qa-4/playwright.config.ts --project=api-postgrest

# Rodar apenas os fluxos E2E (Backoffice e KDS)
npx playwright test --config tests/squads/qa-4/playwright.config.ts --project=e2e-desktop-chrome

# Abrir o relatório HTML gerado
npx playwright show-report playwright-report/qa-4
```


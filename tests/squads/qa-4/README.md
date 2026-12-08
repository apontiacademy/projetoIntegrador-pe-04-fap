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

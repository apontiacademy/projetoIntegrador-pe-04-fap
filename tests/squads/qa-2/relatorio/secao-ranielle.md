# Seção do relatório - Ranielle Ribeiro

> Seção preparada pelo Caio (QA Lead), pois não foi enviada até o prazo.

## Módulo
Compras, NF-e, Kardex e trava de auditoria.

## 1. Cobertura

| Arquivo | O que testa |
|---|---|
| `e2e/backoffice.spec.ts` | Acesso a Compras, Importação de XML NF-e e Auditoria Kardex. |
| `unit/nfeXmlParser.test.ts` | Leitura do XML da NF-e. |
| `e2e/negative-rdc216-ranielle.spec.ts` | Com a auditoria Bloqueada, a edição de cardápio fica congelada e a baixa PVPS (ordem de validade) fica travada. |
| `api/supabase-contracts.spec.ts` | Contrato das tabelas `hot_box_deliveries`, `proposal_quotes` e `tenant_configs`. |
| `gherkin/estoque-pvps.feature` | Cenários de estoque PVPS. |

## 2. Bugs encontrados
Nenhum bug encontrado. Todos os testes passaram.

## 3. Recomendações
- Testar uma NF-e com XML inválido ou incompleto.
- Rodar a trava de auditoria no CI, pois é uma regra da RDC 216.

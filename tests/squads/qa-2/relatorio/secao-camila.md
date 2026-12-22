# Seção do relatório - Camila Larissa

> Seção preparada pelo Caio (QA Lead), pois não foi enviada até o prazo.

## Módulo
Requisição de estoque D-1, cardápio e segurança do PIN.

## 1. Cobertura

| Arquivo | O que testa |
|---|---|
| `e2e/stock-requisitions.spec.ts` | Cria, libera e registra devolução de uma requisição D-1. |
| `api/stock-requisitions.spec.ts` | Contrato das tabelas `stock_requisitions` e `stock_movements`. |
| `e2e/rbac-security-camila.spec.ts` | Bloqueio após 5 PINs errados, Master Admin não entra por PIN, fechar modal e drawer com a tecla Esc. |
| `unit/stockRequisitions.test.ts` e `unit/stockRequisitions.component.test.ts` | Regras e componente da requisição de estoque. |
| `unit/menuMath.test.ts` | Contas do cardápio. |
| `gherkin/cardapio-indicadores.feature` | Cenários de cardápio e indicadores. |

## 2. Bugs encontrados
Nenhum bug encontrado. Todos os testes passaram.

Observação: o teste de requisição D-1 usa o cardápio que existe no Lab. Quando o professor atualizou os dados, o teste quebrou e foi ajustado (ver Recomendações).

## 3. Recomendações
- Não deixar o teste depender de um nome fixo de cardápio. Se o dado do Lab mudar, o teste quebra sem ser bug.
- Fazer o teste criar o próprio dado antes de usar.

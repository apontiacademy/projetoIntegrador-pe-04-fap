# Seção do relatório – Ranielle

## Módulo
Compras, NF-e, Kardex e auditoria (foco na trava de Auditoria Bloqueada – RDC 216, congelamento de edição de cardápio e validação de baixa PVPS).

## 1. Cobertura
Os testes E2E negativos validam o comportamento da trava de auditoria (`Auditoria: Bloqueada`) em fluxos críticos de cardápio e controle de estoque/validade (PVPS).

| Arquivo | O que testa |
|---|---|
| `e2e/negative-rdc216-ranielle.spec.ts` | Verifica que, com a auditoria bloqueada (`aria-pressed="true"`), a edição de cardápio fica congelada e a baixa PVPS em ordem de validade fica travada. |

## 2. Bugs encontrados
Nenhum bug encontrado. Os fluxos testados em ambiente Lab responderam conforme o esperado para a regra de negócio da trava de auditoria RDC 216 (2/2 testes aprovados na execução via Playwright: `2 passed (12.5s)`).

## 3. Recomendações
- **Ampliar cobertura de compras e NF-e:** adicionar testes automatizados E2E e de API cobrindo cenários negativos de lançamento de NF-e (ex.: nota duplicada, divergência de quantidade/valor e campos obrigatórios) e rastreabilidade no Kardex.
- **Validar mensagens de feedback ao usuário:** incluir asserções verificando se o sistema exibe avisos claros quando uma edição de cardápio ou baixa PVPS é impedida pela trava de auditoria bloqueada, facilitando o uso operacional.
- **Execução contínua no CI:** manter a suíte `e2e/negative-rdc216-ranielle.spec.ts` integrada ao pipeline de CI do squad (`qa-2-ci.yml`) para evitar regressões nas regras de bloqueio de auditoria.
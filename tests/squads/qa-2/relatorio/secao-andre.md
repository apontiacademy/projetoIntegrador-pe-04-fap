# Seção do relatório - André Chagas

> Seção preparada pelo Caio (QA Lead), pois não foi enviada até o prazo.

## Módulo
Login, Ficha Técnica, API base e RBAC por PIN.

## 1. Cobertura

| Arquivo | O que testa |
|---|---|
| `e2e/backoffice.spec.ts` | Login admin no Lab e acesso ao módulo de Ficha Técnica. |
| `api/supabase-contracts.spec.ts` | Contratos da API (status, headers e colunas) de `kitchen_units`, `ingredients`, `technical_sheets` e `daily_menu_plans`, e recusa de requisição sem `apikey`. |
| `e2e/rbac-security-andre.spec.ts` | Cozinheiro e Atendente (entrando por PIN) não veem o botão de Backoffice nem valores em R$. |
| `gherkin/rbac-pin.feature` | Cenários de acesso por PIN. |

## 2. Bugs encontrados
Nenhum bug encontrado. Todos os testes passaram.

## 3. Recomendações
- Rodar esses testes no CI a cada PR, para perceber cedo se alguma mudança liberar tela ou valor para o perfil errado.
- Testar também o perfil Gerente por PIN.

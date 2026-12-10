# Relatório de achados de segurança — QA-5, Sprint 2 (Integrante 5)

Ambiente: build local do branch `sprint-2/qa-5/api-e2e-happy-path` em modo `staging` (mesmo código do Lab).
**Falta repetir cada achado no Lab antes de abrir o bug oficial** (a execução local não substitui o Lab).

| ID | Severidade sugerida | Achado | Evidência (teste) |
|---|---|---|---|
| SEC-01 | Crítica | O papel (`role`) vem de um campo editável da sessão no `localStorage`. Um cozinheiro travado no KDS edita `role` para `admin`, recarrega e ganha o Backoffice inteiro (inclui "Configurações & Equipe"). Causa: `authService.getCurrentUser()` aplica `...parsed` por cima do cadastro e só protege e-mail, nome e `isMasterAdmin`. | `protecao-rotas-sessao.spec.ts` — SEC-01 (esperado) e SEC-01 (evidência) |
| SEC-02 | Alta | `setSession` grava o usuário inteiro no `localStorage`, incluindo a **senha em texto puro** (ex.: o campo `password` do admin). | `protecao-rotas-sessao.spec.ts` — SEC-02 |
| SEC-03 | Média | SRS §2 diz que a Nutricionista **não** vê valores em R$ (`canViewFinancials = Não`); o sistema mostra R$ no Painel Geral, Fichas Técnicas, Orçamentos e Estoque (`verCustosFinanceiros: true` em `permissionsData.ts`). Pode ser SRS desatualizado: decisão do Tech Lead. | `rbac-backoffice.spec.ts` — SEC-03 e teste de evidência |
| SEC-04 | Média | SRS §2 diz "Estoque, Lotes PVPS & Kardex = Não" para a Nutricionista; o sistema libera o módulo "Estoque & PVPS" (`comprasEstoque: true`, com comentário de que é intencional). Mesma decisão do SEC-03. | `rbac-backoffice.spec.ts` — SEC-04 |
| SEC-05 | Média | O bloqueio de 5 tentativas de PIN usa `sessionStorage`: limpar o armazenamento, trocar de aba ou usar janela anônima zera o contador. Um PIN de 4 dígitos tem 10 mil combinações. O bloqueio deveria ser validado no servidor. | `pin-auth.spec.ts` — SEC-05 |

## Divergências menores a confirmar com o Tech Lead

- SRS §2 marca "Expedição Hot Box = Não" para cozinheiro e atendente; o sistema libera `hotBoxes: true` para os dois (hoje não aparece no KDS, mas a permissão está na matriz).
- `isTabAllowed` aceita a aba `unidades` para `gerente`, mas o menu e o conteúdo só liberam para `admin` (sem impacto visível hoje; é incoerência na regra).
- A conta Master (`isMasterAdmin`) não existe em `defaultUsers.ts` desta branch; no login via Supabase, qualquer e-mail com "cesic" cadastrado em `app_users` vira Master (`authService.login`). Vale perguntar se isso é intencional.

## O que foi confirmado como correto

- Os 7 PINs (7100, 7200, 7300, 7400, 7500, 8100, 8200) levam ao shell certo e gravam o papel certo.
- 5 PINs inválidos ativam o cooldown de 60 s; 4 não ativam; durante o bloqueio até o PIN certo é recusado.
- Conta `isMasterAdmin` nunca entra por PIN (testado com usuário local de controle).
- Cozinheiro e atendente: sem "Segure p/ Backoffice" no DOM, sem menu, com "Sair", zero R$ nas 4 estações e no Modo Cubas, KDS mantido após recarregar e com `?mode=kiosk`.
- Sem sessão, `/` e `/?mode=kiosk` mostram só o login.
- Menu lateral de cada perfil de Backoffice bate com a matriz do código; estoquista não vê R$.

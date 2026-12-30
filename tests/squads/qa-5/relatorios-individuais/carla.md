# APONTI - RESIDÊNCIA EM TESTE DE SOFTWARE | QA-5 <br> RELATÓRIO INDIVIDUAL - PROJETO GASTROCORE ERP

## IDENTIFICAÇÃO

| Informação | Descrição |
|---|---|
| **Nome:** | Carla Beatriz |
| **GitHub:** | [matos617](https://github.com/matos617) |
| **Área de atuação:** | QA Leader: testes unitários, Gherkin, E2E de segurança e RBAC, integração |
| **Projeto:** | GastroCore – Projeto Integrador FAP 2026 |
| **Squad:** | QA-5 |

## 1. Resumo por sprint

| Sprint | Meu papel | Entregas |
|---|---|---|
| 1 | Integrante 1: Backoffice | 72 cenários Gherkin e 34 testes unitários |
| 2 | Integrante 5: Segurança, RBAC/PIN e CI | 4 specs E2E (63 testes listados, desktop e celular) e achados SEC-01 a SEC-05 |
| 3 | Integrante 4: rbac-security | 7 testes E2E de PIN, KDS e Master Admin |
| 4 | Integração e PR | Consolidação, CI Gate, relatório, slides e pitch |

## 2. Sprint 1: Backoffice

- **O que fiz:** exploração do Backoffice e mapeamento de login, usuários, permissões e funções administrativas em Gherkin (`gherkin/carla-backoffice-gherkin/`).
- **Cenários:** login e PIN (27), matriz RBAC (16), usuários (14), cardápio (8) e administrativo (7).
- **Unitários:** `calculateDayCost` e `getCmvColor`, 34/34 aprovados (reexecutados em 30/12/2026).
- **`parseNfeXmlToIngredients`:** fazia parte do meu escopo; os testes dessa função no repositório estão em `unit/gustavo-acougue-unit/nfe-xml-parser.test.ts`.

## 3. Sprint 2: Segurança, RBAC/PIN e integração com o CI

- **O que fiz:** testes dos 7 perfis do Lab, login por PIN, acessos permitidos e negados, isolamento do KDS e proteção de rotas e sessão (`e2e/carla-seguranca-rbac-e2e/`).
- **CI:** apoio à inclusão dos testes de segurança no CI Gate.
- **Última execução registrada no relatório do squad:** 58 aprovados, 2 falhas na verificação da interface e 1 ignorado.

## 4. Sprint 3: rbac-security

- **O que fiz:** Cozinheiro (PIN 8100) e Atendente (PIN 8200) sem botão de Backoffice e sem R$, cooldown de 60 s após 5 PINs errados, bloqueio do Master Admin na tela rápida, fechamento com Escape e layout 390×844.
- **Arquivo:** `e2e/carla-pins-cooldown-admin-e2e/carla-rbac-security.spec.ts`.
- **Situação:** a configuração do Playwright não encontrava o arquivo; corrigido na Sprint 4. Falta registrar a execução no Lab.

## 5. Sprint 4: Integração e PR

- **Branch:** `sprint-4/qa-5/ci-gate-relatorio-final`.
- **O que fiz:** integração das entregas, ajuste do CI Gate, consolidação do relatório de qualidade, slides e roteiro do pitch.
- **Pendente:** execução do workflow, PR para `staging` com `Closes #55` e gravação do vídeo.

## 6. Problemas encontrados

| ID | Problema | Severidade | Situação |
|---|---|---|---|
| SEC-01 | Editar `role` no `localStorage` transforma cozinheiro em admin | Crítica | Reproduzido em build local |
| SEC-02 | Senha em texto puro no `localStorage` | Alta | Reproduzido em build local |
| SEC-03 | Nutricionista vê valores em R$, contra o SRS | Média | Aguarda decisão |
| SEC-04 | Nutricionista acessa Estoque e PVPS, contra o SRS | Média | Aguarda decisão |
| SEC-05 | Limpar o `sessionStorage` remove o bloqueio de PIN | Média | Reproduzido em build local |
| Gherkin | Colaborador cadastrado pela tela não consegue entrar por PIN | A definir | Candidato, confirmar no Lab |
| Gherkin | Financeiro (somente leitura) pode alterar a trava de auditoria | A definir | Candidato, confirmar no Lab |

## 7. Dificuldades

- Regras diferentes entre o SRS e o código: registradas como divergência, sem supor a correta.
- Lab com verificação da Vercel ("Código 21") em algumas execuções.
- Integração: rascunho do CI com erro de indentação e suítes que gravavam no HML, além de 7 testes fora da configuração.

Em todo o ciclo de testes, minha principal dificuldade foi ser o QA Líder. Muitas coisas eu percebi que eu poderia ter planejado antes de iniciar cada sprint, e em muitas outras eu não tive resposta ou solução para ajeitar por conta própria. 

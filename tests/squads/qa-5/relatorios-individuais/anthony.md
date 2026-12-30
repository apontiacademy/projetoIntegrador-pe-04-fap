# APONTI - RESIDÊNCIA EM TESTE DE SOFTWARE | QA-5 <br> RELATÓRIO INDIVIDUAL - PROJETO GASTROCORE ERP

## IDENTIFICAÇÃO

| Informação | Descrição |
|---|---|
| **Nome:**	| Anthony Ricardo |
| **GitHub:** | [anthony-ricardox](https://github.com/anthony-ricardox) |
| **Área de atuação:** | Qualidade de Software: testes unitários, E2E, de API e de segurança |
| **Projeto:** | GastroCore – Projeto Integrador FAP 2026 |
| **Squad:** | QA-5, com a QA Leader Carla |
| **Período:** | Período Sprint 1 (entrega em 29/11/2026) a Sprint 4 (merge em 28/12/2026) |
| **Data do relatório:** | 29/12/2026, com todas as suítes reexecutadas nesse dia |

## 1. Resumo executivo
### Conclusão:
Em 4 sprints entreguei 4 itens de teste, com **5 PRs mergeados, 35 commits e 260 testes automatizados**, além de 24 cenários Gherkin. Os testes registraram **32 problemas distintos**. O mais grave é de segurança e foi classificado como crítico (QA5-ANT-01: a chave pública do banco lê as colunas `pin` e `password_hash`).

Em 29/12/2026 reexecutei todas as suítes que não gravam dados. Os resultados se repetiram e o HML ficou sem nenhum dado de teste.

### Indicadores gerais

| 5 PRs mergeados | 35 commits | 260 testes automatizados | 32 problemas registrados | 1 achado crítico |
|---:|---:|---:|---:|---:|

### Entregas por sprint

| Sprint | Meu papel | Tipos de teste | Testes | Resultado | PR |
|---|---|---|---|---|---|
| 1 | Integrante 4: Gherkin e Vitest de Estoque/PVPS | BDD e unitário | 24 cenários e 40 testes | 40/40 verdes, 8 dúvidas | #73 (29/11) |
| 2 | Integrante 3: Backoffice E2E | E2E (Playwright), caminho feliz | 10 testes e 2 logins | 12/12 verdes, 9 problemas | #90 e #104 |
| 3 | Item 2: negativos de auditoria e PVPS (RDC 216) | E2E negativo com rede interceptada | 8 testes | 5 verdes e 3 defeitos provados | #132 (14/12) |
| 4 | Item 3: Unit, API e cobertura | Unitário, cobertura, contrato de API, segurança | 198 unitários e 4 de API | Cobertura de 5,13% para 8,81%, 11 achados | #181 (28/12) |

---

## 2. Bugs encontrados

Registrei 32 problemas nas 4 sprints. A tabela começa pelos de severidade crítica e alta. A severidade foi proposta só na Sprint 4; nas outras, indico o tipo do problema ou como foi verificado.

| Problema | Sprint | Classificação |
|---|---|---|
| QA5-ANT-01: a chave pública do banco lê e grava todas as tabelas, e a `app_users` expõe as colunas `pin` e `password_hash` | 4 | **Crítica** |
| QA5-ANT-02: usuário sem senha cadastrada entra com qualquer senha | 4 | **Alta** |
| QA5-ANT-03: a senha é gravada em texto puro e comparada no navegador | 4 | **Alta** |
| QA5-ANT-04: e-mail que contém "cesic" vira Master Admin | 4 | **Alta** |
| QA5-ANT-06: nutricionista vê valores em R$ (o SRS diz "Não") | 4 | **Alta** |
| QA5-ANT-11: o backup sai sem os dados do app, e o restore grava onde o app não lê | 4 | **Alta** |
| Com a auditoria bloqueada, "Replicar para outra data" ainda grava cardápio em dia passado | 3 | Defeito provado |
| A baixa PVPS consome lote vencido, contra a RDC 216 | 1 e 3 | Defeito provado |
| Saída maior que o saldo zera o estoque e registra no Kardex mais do que havia | 1 e 3 | Defeito provado |
| O Kardex grava a hora em UTC: movimento depois das 21h aparece no dia seguinte | 2 | Defeito |
| "Adicionar Insumo" salva a ficha técnica incompleta, com uma linha extra de 1 kg | 2 | Defeito |
| A gaveta de lotes PVPS segue a ordem de entrada, e não a validade, até a primeira saída | 2 | Defeito |
| "PVPS Lote X" mostra o último lote que entrou, e não o próximo a vencer | 2 | Defeito |
| Lote esgotado continua em "Lotes Ativos" com 0,0 kg | 2 | Defeito |
| A validade sugerida em "Novo Insumo" é uma data no passado | 2 | Defeito |
| QA5-ANT-05: o bloqueio de 60 s do PIN some ao abrir outra aba | 4 | Média |
| QA5-ANT-07: nutricionista acessa Estoque, Lotes PVPS e Kardex (o SRS diz "Não") | 4 | Média |
| QA5-ANT-08: nutricionista acessa Orçamentos e Eventos (o SRS diz "Não") | 4 | Média |
| QA5-ANT-10: perfil ausente no mapa de permissões herda as permissões do admin | 4 | Média |
| O botão de auditoria não exige permissão e grava a trava só no navegador | 3 | Exploração e código |
| "Adicionar Turno" funciona em dia passado com a trava, e "Replicar Semana" pode sobrescrever semana auditada | 3 | Leitura do código |
| Saída com quantidade 0 ou negativa é ignorada sem aviso ao usuário | 3 | Exploração |
| Campos do login, buscas e formulários sem rótulo, e aviso de sucesso sem `role=alert` | 2 | Acessibilidade |
| Margem com ponto ("63.9%") e categoria exibida como código ("guarnicao") | 2 | Interface |
| Alterar o "Saldo Atual" de insumo com lotes não tem efeito nem aviso | 2 | Dúvida |
| QA5-ANT-09: permissões dos perfis de chão divergem do SRS, sem efeito na tela | 4 | Baixa (dúvida) |

As outras 6 são dúvidas de regra da Sprint 1, registradas para a QA Leader: desempate entre lotes de mesma validade, validade padrão fixa na entrada, balanço que não mexe nos lotes, custo médio oculto para quem registra o lote, balanço que não aceita saldo 0 e custo médio não recalculado depois de uma saída.

---

## 3. Sprint 1: Gherkin e testes unitários de Estoque/PVPS

- **O que fiz:** 24 cenários Gherkin e 40 testes unitários (Vitest) de estoque, lotes PVPS e vencimento.
- **Resultado:** 40/40 verdes, repetidos na reexecução de 29/12/2026.

---

## 4. Sprint 2: Backoffice E2E com Playwright

- **O que fiz:** configurei o Playwright do squad, com uma trava que impede rodar contra o PRD, e escrevi 10 testes de caminho feliz e 2 logins.
- **Resultado:** 12/12 verdes em 07/12/2026. Em 29/12, reexecutei só os que não gravam dados (login, smoke e filtros Vencido e Baixo), e os 4 passaram.

---

## 5. Sprint 3: negativos da trava de auditoria e da baixa PVPS (RDC 216)

- **O que fiz:** 8 testes negativos da trava de auditoria do cardápio e da baixa PVPS, com a rede interceptada para não gravar no HML.
- **Resultado:** 5 testes passam e 3 provam defeitos, que continuavam presentes na reexecução de 29/12/2026.

**Figura 1.** Defeito: a saída consome o lote vencido, contra a RDC 216.

---

## 6. Sprint 4: testes unitários, de API e cobertura

- **O que fiz:** 5 suítes unitárias (permissões, login por PIN e por e-mail, backup e ambiente), um contrato de segurança da API e o relatório `COBERTURA.md`.
- **Resultado:** dos 198 testes unitários, 189 passam, 6 são falhas conhecidas e 3 são dúvidas. A cobertura de linhas subiu de 5,13% para 8,81%. No contrato de segurança, 2 testes passam e 2 ficam pendentes por causa do achado QA5-ANT-01.

**Figura 2.** Minhas 5 suítes: 189 passam, 6 falhas conhecidas e 3 dúvidas, em 198 testes (29/12/2026).

---

## 7. Dificuldades e como resolvi

| Dificuldade | O que fiz |
|---|---|
| O Lab passou a gravar no HML no dia do freeze da Sprint 2 | Revisei os testes que dependiam dos dados de exemplo. Uma sondagem deixou 2 insumos `qa5-sonda-...` no HML, que reportei para limpeza. |
| Testar sem sujar o ambiente compartilhado | Criei o banco simulado na Sprint 3 e usei consultas `limit=0` na Sprint 4. |
| Regras ambíguas ou diferentes entre o SRS e o código | Registrei como dúvida para a QA Leader, sem supor o comportamento. |
| PR aberto para a staging por engano (#131) e PR duplicado (#180) | Fechei os dois e passei a conferir a branch de destino antes de criar o PR. |

---

## 8. Aprendizados

- **Técnicas de teste:** valor-limite, tabela de decisão, Page Object, testes negativos com interceptação de rede e contrato de API.
- **Documentar defeito sem quebrar a pipeline:** `it.fails`, `test.fail` e `it.todo` deixam o defeito visível e rastreável.
- **Segurança:** credenciais só no `.env.local`, nenhum dado sensível lido nos testes e achado crítico reportado primeiro à QA Leader.
- **Evidência também é dado sensível:** relatórios de teste podem guardar o que foi digitado e precisam ser revisados antes de compartilhar.
- **Git em equipe:** branch pessoal com PR para a branch da equipe, commits pequenos no padrão `test(qa-5): ...` e `git add` por caminho.

# Relatório de Qualidade — Squad QA-5

Sprint 4 · Matriz de bugs e avaliação de qualidade

## 1. Resumo executivo

**Veredito:** Pendente de aceite para fechamento. Os unitários e o build HML passaram, a branch do integrante 3 acrescenta medições de cobertura e contratos de API somente leitura, e os 5 testes mobile passaram no Lab. Há achados de segurança, inclusive uma exposição confirmada no HML. Nos demais E2E, 19 de 28 testes passaram; as falhas restantes estão concentradas em seletores/expectativas e no helper de simulação, sem bug funcional confirmado nessa rodada.

Este relatório cobre somente o trabalho da QA-5 no GastroCore. Os documentos de outros squads não são avaliados aqui.

## 2. Matriz de bugs confirmados

SEC-01, SEC-02 e SEC-05 estão documentados nos specs de segurança da QA-5 e apareceram como falhas esperadas nos testes `test.fail()`. QA5-ANT-01 é um achado separado, confirmado por uma consulta de leitura no HML e documentado pelo integrante 3. Um teste marcado como `test.fail()` registra que a falha do produto é esperada; o resultado verde da suíte não significa que o comportamento foi corrigido.

| ID | Módulo | Título | Severidade | Passos para reproduzir | Esperado × obtido | Evidência | Spec que cobre |
|---|---|---|---|---|---|---|---|
| SEC-01 | Autenticação / sessão / RBAC | Papel de usuário pode ser elevado editando `role` no `localStorage` | Crítica | Entrar no KDS com PIN de cozinheiro, alterar `role` para `admin` no `localStorage` e recarregar | Esperado: o papel continua validado e o Backoffice permanece bloqueado. Obtido: a sessão aceita `admin` e libera o menu administrativo | Teste SEC-01 e teste de evidência no E2E de segurança | `e2e/carla-seguranca-rbac-e2e/specs/protecao-rotas-sessao.spec.ts` |
| SEC-02 | Autenticação / sessão | Senha fica salva em texto puro no `localStorage` | Alta | Autenticar pelo perfil de demonstração e inspecionar o objeto da sessão no `localStorage` | Esperado: a sessão não contém a senha. Obtido: o campo `password` é persistido no navegador | Teste SEC-02 no E2E de segurança | `e2e/carla-seguranca-rbac-e2e/specs/protecao-rotas-sessao.spec.ts` |
| SEC-05 | Autenticação por PIN | Limpar o `sessionStorage` remove o bloqueio de PIN | Alta | Fazer cinco tentativas inválidas, acionar o bloqueio, limpar o `sessionStorage` e tentar um PIN válido | Esperado: o bloqueio continua ativo. Obtido: o contador local pode ser apagado e o PIN volta a ser aceito | Teste SEC-05 no E2E de segurança | `e2e/carla-seguranca-rbac-e2e/specs/pin-auth.spec.ts` |
| QA5-ANT-01 | API / segurança de usuários | A chave pública `anon` permite consultar `pin` e `password_hash` em `app_users` | Crítica | Fazer `GET /rest/v1/app_users?select=pin,password_hash&limit=0` com a chave pública usada pelo app | Esperado: 401/403. Obtido: HTTP 200 no HML; a consulta sem dados foi usada para confirmar a exposição das colunas | Execução HML de 20/12/2026 documentada no relatório de cobertura do integrante 3 | `api/anthony-seguranca-api/exposicao-app-users.spec.mjs` |

## 3. Pontos a confirmar antes de abrir como bugs

| ID | Módulo | Divergência | Situação |
|---|---|---|---|
| SEC-03 | RBAC / dados financeiros | O SRS diz que a nutricionista não deve ver valores em R$, enquanto o código e a interface liberam esses valores | Precisa de decisão do Tech Lead sobre qual regra é a correta |
| SEC-04 | RBAC / estoque | O SRS diz que a nutricionista não deve acessar Estoque & PVPS, mas o código libera o módulo | Precisa de decisão do Tech Lead; o código contém comentário indicando que a liberação pode ser intencional |
| KDS supervisor | KDS / saída para Backoffice | Em uma execução, segurar o botão por 1,2 s não retornou ao Backoffice | Não confirmado: a repetição foi interceptada pela verificação Vercel “Código 21” antes de o app carregar |

## 4. Cobertura por módulo

Os totais de E2E abaixo são inventário obtido com `playwright --list`; eles indicam cenários encontrados, não testes aprovados. Os unitários foram executados.

| Módulo / camada | Cobertura encontrada | Resultado verificado |
|---|---|---|
| Regras de negócio, estoque, PVPS, receitas, CMV, proteínas, RDC 216, D-1, login e RBAC (Vitest) | Execução local: 16 arquivos e 141 testes. Relatório do integrante 3 na branch `sprint-4/qa-5/anthony`: 21 arquivos, 330 passaram, 6 `it.fails` e 3 `it.todo`; cobertura medida de 8,81% das linhas de `src/` | Execução local: 141 passaram. Evidência consolidada do integrante 3: 330 passaram; os 6 casos `it.fails` são defeitos conhecidos documentados, e 3 casos ficaram como dúvida |
| Contratos da API PostgREST | O relatório do integrante 3 registra 29/29 testes Node de leitura, 2 testes de segurança aprovados e 2 pendências `todo` para `app_users`. O spec Playwright `supabase-contracts.spec.ts` teve 1/15 GETs aprovados porque espera HTTP 200 e o HML responde 206 | Evidência de leitura no HML disponível na branch `sprint-4/qa-5/anthony`. CRUD e chamadas que escrevem não foram executados: a QA Leader restringiu o HML a leitura. A execução local segue sem as variáveis configuradas |
| Backoffice, fichas técnicas, estoque, requisições, beneficiamento e NF-e | 14 cenários E2E e 2 projetos de setup | 6 dos 14 cenários passaram; 8 falharam. Os erros observados incluem seletores de navegação que exigem nome exato apesar de badges, expectativa de heading e contagem de linhas. Os dois projetos de setup passaram |
| KDS e produção | 12 cenários E2E entre fluxo feliz, operações e RDC 216 | 11 passaram; 1 falhou ao procurar o botão “Finalizar / Bump” após iniciar o ticket |
| Auditoria e baixa PVPS | 8 cenários E2E | 6 passaram; 1 falhou de forma repetível em `BancoSimulado.responder` (`Response has been disposed`) e 1 não executou após o erro de teardown. O Lab carregou e o login de teste funcionou |
| Segurança, PIN e RBAC | 61 cenários E2E listados | Na execução anterior: 58 passaram, 2 falharam durante a verificação da interface e 1 foi ignorado. Uma execução posterior conseguiu acessar o Lab; os casos selecionados precisam ser repetidos para fechar o resultado |
| Responsividade mobile | 5 cenários E2E na viewport 390×844 | 5 passaram; largura, menu, Escape, clique no fundo e navegação para Cardápio |
| Beneficiamento e fechamento com Esc | 2 cenários E2E da pasta do Pauloluz | Já houve uma execução do usuário com 2 aprovados. Na repetição desta rodada, o Lab mostrou a verificação Vercel “Código 21” antes do login |

**Inventário Playwright:** 117 testes em 17 arquivos. Esse número vem da descoberta de testes e não representa cobertura de linhas ou branches.

**Cobertura de código:** a medição informada pelo integrante 3 foi feita com `@vitest/coverage-v8` instalado sem salvar dependências e está registrada em `unit/anthony-cobertura-unit/COBERTURA.md`, na branch `sprint-4/qa-5/anthony`. O percentual total reportado é 8,81% de linhas de `src/`; a cobertura varia por módulo. Nesta máquina, o provider não está instalado e essa medição não foi repetida.

## 5. Verificações executadas

| Verificação | Comando | Resultado |
|---|---|---|
| Unitários QA-5 | `npx vitest run --config tests/squads/qa-5/vitest.config.ts` | 141 passaram em 16 arquivos |
| Descoberta Playwright | `npx playwright test --config tests/squads/qa-5/playwright.config.ts --list` | 117 testes em 17 arquivos |
| Build HML | `npm run build:hml` | Passou. Vite exibiu avisos sobre `__dirname` e tamanho de chunk |
| Lint global | `npm run lint` | Falhou com erros TypeScript em arquivos de QA-3/QA-4 por importações `@playwright/test` não resolvidas. Não apareceu erro em arquivo da QA-5 |
| API | Specs Node de leitura e contrato `app_users`, conforme `unit/anthony-cobertura-unit/COBERTURA.md` na branch do integrante 3 | 29/29 contratos de leitura passaram; `app_users`: 2 passaram e 2 ficaram `todo`. A execução local está bloqueada pela falta de variáveis; o HML permanece somente leitura, conforme decisão da QA Leader |
| Auditoria/PVPS | `npx playwright test --config tests/squads/qa-5/playwright.config.ts --project=e2e-auditoria-pvps` | 8 testes: 6 passaram, 1 falhou no helper `BancoSimulado` e 1 não executou após o erro. O caso que falhou também falhou isoladamente com `Response has been disposed`; não foi confirmado bug do produto |
| Backoffice, KDS e RDC 216 | `npx playwright test --config tests/squads/qa-5/playwright.config.ts --project=e2e-happy-path-backoffice --project=e2e-backoffice --project=e2e-backoffice-nutricionista --project=e2e-happy-path-kds --project=e2e-kds --project=e2e-kalleby-rdc216` | 28 testes: 19 passaram e 9 falharam. Os projetos de setup passaram; os erros de Backoffice incluem seletores/expectativas e o erro de KDS ocorreu ao localizar o botão de finalização. Nenhum desses erros foi confirmado como defeito do produto |
| Responsividade mobile | `npx playwright test --config tests/squads/qa-5/e2e/gustavo/playwright.mobile.config.ts` | 5 passaram no Lab, viewport 390×844 |

As screenshots, vídeos e traces gerados pelo Playwright estão nas pastas ignoradas `test-results/` e `tests/squads/qa-5/test-results/`; servem para revisão local e não devem ser commitados.

## 6. Recomendações

- Corrigir SEC-01, SEC-02 e SEC-05 antes da liberação ou registrar formalmente o aceite do risco.
- Pedir ao Tech Lead uma decisão para SEC-03 e SEC-04; manter como divergências de requisito até essa decisão.
- Corrigir ou estabilizar `BancoSimulado.responder` e repetir o cenário de trava da auditoria; o erro observado foi no helper, não uma falha funcional confirmada.
- Revisar os seletores e as expectativas dos E2E de Backoffice e o seletor do botão de finalização do KDS; repetir os nove cenários que falharam antes de classificá-los como bugs do produto.
- Para repetir os contratos Node de leitura localmente, configurar `SUPABASE_HML_URL` e `SUPABASE_HML_ANON_KEY`; não incluir credenciais no relatório ou no Git. Não rodar as suítes de escrita no HML compartilhado.
- Corrigir o `npm run lint` global, que atualmente falha em importações de Playwright em QA-3/QA-4; esse bloqueio está fora dos arquivos da QA-5.
- Acrescentar os resultados E2E e as evidências finais do integrante 4 quando estiverem disponíveis.

## 7. Pendências para a consolidação final

- Repetição local dos contratos de API somente leitura, caso seja necessário reproduzir a evidência do integrante 3; os testes de escrita seguem fora do HML por decisão da QA Leader.
- Investigar o erro de resposta descartada em `BancoSimulado.responder` e repetir o teste de trava da auditoria.
- Revisar e repetir os nove E2E de Backoffice/KDS que falharam por seletores ou expectativas.

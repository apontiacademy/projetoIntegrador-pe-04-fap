# Registro de Entregas: Squad QA-1

- Data da execução: 26/12/2026, 17:20:52
- Branch: sprint-4/qa-1/ci-gate-relatorio-final
- Commit: 942b35e

## Arquivos de entrega

| Item | Responsáveis | Situação nesta máquina |
|---|---|---|
| tests/squads/qa-1/vitest.config.ts | Lucas e Paulo | Presente |
| tests/squads/qa-1/playwright.config.ts | Lucas e Paulo | Presente |
| .github/workflows/qa-1-ci.yml | Lucas e Paulo | Presente |
| tests/squads/qa-1/RELATORIO_QUALIDADE.md | João e Natália | Presente |

## Testes da squad

### api (1 arquivos)
- api/supabase-contracts.spec.ts

### e2e (6 arquivos)
- e2e/backoffice.spec.ts
- e2e/kds.spec.ts
- e2e/mobile-responsive.spec.ts
- e2e/negative-rdc216.spec.ts
- e2e/rbac-security.spec.ts
- e2e/fixtures/nfe-teste.xml

### unit (6 arquivos)
- unit/kioskUtils.spec.ts
- unit/menuMath.test.ts
- unit/nfeXmlParser.spec.ts
- unit/pricingStrategy.spec.ts
- unit/recipeMath.test.ts
- unit/stockRules.test.ts

### gherkin (8 arquivos)
- gherkin/backoffice.feature
- gherkin/calculos-cardapio.feature
- gherkin/kds-balanca-desperdicio.feature
- gherkin/kds-despensa-rapida.feature
- gherkin/kds-fila.feature
- gherkin/kds-pin.feature
- gherkin/kds-rbac.feature
- gherkin/kds-temperatura-rdc.feature

## Execução do Playwright (API e E2E)

Total: 54 | Passou: 33 | Falhou: 5 | Instável: 0 | Ignorado: 16

| Nº | Arquivo | Teste | Resultado | Vídeo | Trace |
|---|---|---|---|---|---|
| 1 | api/supabase-contracts.spec.ts | deve possuir as 15 tabelas previstas | Passou | - | traces/01-supabase-contracts-deve-possuir-as-15-tabelas-previstas-passou.zip |
| 2 | api/supabase-contracts.spec.ts | deve possuir as credenciais do Supabase configuradas | Falhou | - | traces/02-supabase-contracts-deve-possuir-as-credenciais-do-supabase-configuradas-falhou.zip |
| 3 | api/supabase-contracts.spec.ts | deve consultar uma tabela do Supabase HML e validar os dados | Falhou | - | traces/03-supabase-contracts-deve-consultar-uma-tabela-do-supabase-hml-e-validar-os-dados-falhou.zip |
| 4 | api/supabase-contracts.spec.ts | deve configurar corretamente os headers da requisição | Falhou | - | traces/04-supabase-contracts-deve-configurar-corretamente-os-headers-da-requisicao-falhou.zip |
| 5 | api/supabase-contracts.spec.ts | deve rejeitar uma chave de autenticação inválida | Falhou | - | traces/05-supabase-contracts-deve-rejeitar-uma-chave-de-autenticacao-invalida-falhou.zip |
| 6 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela kitchen_units | Ignorado | - | traces/06-supabase-contracts-deve-verificar-os-campos-da-tabela-kitchen-units-ignorado.zip |
| 7 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela ingredients | Ignorado | - | traces/07-supabase-contracts-deve-verificar-os-campos-da-tabela-ingredients-ignorado.zip |
| 8 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela technical_sheets | Ignorado | - | traces/08-supabase-contracts-deve-verificar-os-campos-da-tabela-technical-sheets-ignorado.zip |
| 9 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela daily_menu_plans | Ignorado | - | traces/09-supabase-contracts-deve-verificar-os-campos-da-tabela-daily-menu-plans-ignorado.zip |
| 10 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela waste_records | Ignorado | - | traces/10-supabase-contracts-deve-verificar-os-campos-da-tabela-waste-records-ignorado.zip |
| 11 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela hot_box_deliveries | Ignorado | - | traces/11-supabase-contracts-deve-verificar-os-campos-da-tabela-hot-box-deliveries-ignorado.zip |
| 12 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela proposal_quotes | Ignorado | - | traces/12-supabase-contracts-deve-verificar-os-campos-da-tabela-proposal-quotes-ignorado.zip |
| 13 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela tenant_configs | Ignorado | - | traces/13-supabase-contracts-deve-verificar-os-campos-da-tabela-tenant-configs-ignorado.zip |
| 14 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela app_users | Ignorado | - | traces/14-supabase-contracts-deve-verificar-os-campos-da-tabela-app-users-ignorado.zip |
| 15 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela temperature_logs | Ignorado | - | traces/15-supabase-contracts-deve-verificar-os-campos-da-tabela-temperature-logs-ignorado.zip |
| 16 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela stock_movements | Ignorado | - | traces/16-supabase-contracts-deve-verificar-os-campos-da-tabela-stock-movements-ignorado.zip |
| 17 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela kds_dish_status | Ignorado | - | traces/17-supabase-contracts-deve-verificar-os-campos-da-tabela-kds-dish-status-ignorado.zip |
| 18 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela system_heartbeat | Ignorado | - | traces/18-supabase-contracts-deve-verificar-os-campos-da-tabela-system-heartbeat-ignorado.zip |
| 19 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela protein_processing_logs | Ignorado | - | traces/19-supabase-contracts-deve-verificar-os-campos-da-tabela-protein-processing-logs-ignorado.zip |
| 20 | api/supabase-contracts.spec.ts | deve verificar os campos da tabela stock_requisitions | Ignorado | - | traces/20-supabase-contracts-deve-verificar-os-campos-da-tabela-stock-requisitions-ignorado.zip |
| 21 | api/supabase-contracts.spec.ts | deve validar os dados de desperdício com Cubas | Ignorado | - | traces/21-supabase-contracts-deve-validar-os-dados-de-desperdicio-com-cubas-ignorado.zip |
| 22 | e2e/backoffice.spec.ts | deve realizar login como Admin, navegar em Fichas Técnicas e acessar Cardápio & Compras | Passou | videos/22-backoffice-deve-realizar-login-como-admin-navegar-em-fichas-tecnicas-e--passou.webm | traces/22-backoffice-deve-realizar-login-como-admin-navegar-em-fichas-tecnicas-e--passou.zip |
| 23 | e2e/backoffice.spec.ts | Gera, separa e registra devolução parcial de uma Requisição D-1 | Falhou | videos/23-backoffice-gera-separa-e-registra-devolucao-parcial-de-uma-requisicao-d-falhou.webm | traces/23-backoffice-gera-separa-e-registra-devolucao-parcial-de-uma-requisicao-d-falhou.zip |
| 24 | e2e/backoffice.spec.ts | Açougue: conferir painel, tabela e filtros | Passou | videos/24-backoffice-acougue-conferir-painel-tabela-e-filtros-passou.webm | traces/24-backoffice-acougue-conferir-painel-tabela-e-filtros-passou.zip |
| 25 | e2e/backoffice.spec.ts | Açougue: cálculo em tempo real e cancelar | Passou | videos/25-backoffice-acougue-calculo-em-tempo-real-e-cancelar-passou.webm | traces/25-backoffice-acougue-calculo-em-tempo-real-e-cancelar-passou.zip |
| 26 | e2e/backoffice.spec.ts | Importar: abas, orientações e modelo CSV | Passou | videos/26-backoffice-importar-abas-orientacoes-e-modelo-csv-passou.webm | traces/26-backoffice-importar-abas-orientacoes-e-modelo-csv-passou.zip |
| 27 | e2e/backoffice.spec.ts | Importar: pré-visualização do XML NF-e | Passou | videos/27-backoffice-importar-pre-visualizacao-do-xml-nf-e-passou.webm | traces/27-backoffice-importar-pre-visualizacao-do-xml-nf-e-passou.zip |
| 28 | e2e/backoffice.spec.ts | Importar: confirmar importação do XML NF-e | Passou | videos/28-backoffice-importar-confirmar-importacao-do-xml-nf-e-passou.webm | traces/28-backoffice-importar-confirmar-importacao-do-xml-nf-e-passou.zip |
| 29 | e2e/backoffice.spec.ts | Importar: cancelar não confirma a importação | Passou | videos/29-backoffice-importar-cancelar-nao-confirma-a-importacao-passou.webm | traces/29-backoffice-importar-cancelar-nao-confirma-a-importacao-passou.zip |
| 30 | e2e/backoffice.spec.ts | Kardex: estrutura, tipos de movimentação e filtro | Passou | videos/30-backoffice-kardex-estrutura-tipos-de-movimentacao-e-filtro-passou.webm | traces/30-backoffice-kardex-estrutura-tipos-de-movimentacao-e-filtro-passou.zip |
| 31 | e2e/backoffice.spec.ts | Kardex: busca por palavra-chave | Passou | videos/31-backoffice-kardex-busca-por-palavra-chave-passou.webm | traces/31-backoffice-kardex-busca-por-palavra-chave-passou.zip |
| 32 | e2e/kds.spec.ts | 1. Fila de produção exibe contadores e tickets do turno | Passou | videos/32-kds-1-fila-de-producao-exibe-contadores-e-tickets-do-turno-passou.webm | traces/32-kds-1-fila-de-producao-exibe-contadores-e-tickets-do-turno-passou.zip |
| 33 | e2e/kds.spec.ts | 2. POP Drawer abre sem nenhum valor em R$ | Passou | videos/33-kds-2-pop-drawer-abre-sem-nenhum-valor-em-r-passou.webm | traces/33-kds-2-pop-drawer-abre-sem-nenhum-valor-em-r-passou.zip |
| 34 | e2e/kds.spec.ts | 3. Balança em Modo Cubas (GN) calcula o peso e registra a pesagem | Passou | videos/34-kds-3-balanca-em-modo-cubas-gn-calcula-o-peso-e-registra-a-pesag-passou.webm | traces/34-kds-3-balanca-em-modo-cubas-gn-calcula-o-peso-e-registra-a-pesag-passou.zip |
| 35 | e2e/kds.spec.ts | 4. Grupo Alimentar selecionado aparece no visor e na pesagem | Passou | videos/35-kds-4-grupo-alimentar-selecionado-aparece-no-visor-e-na-pesagem-passou.webm | traces/35-kds-4-grupo-alimentar-selecionado-aparece-no-visor-e-na-pesagem-passou.zip |
| 36 | e2e/kds.spec.ts | 5. Registro térmico conforme RDC 216 é gravado no histórico | Passou | videos/36-kds-5-registro-termico-conforme-rdc-216-e-gravado-no-historico-passou.webm | traces/36-kds-5-registro-termico-conforme-rdc-216-e-gravado-no-historico-passou.zip |
| 37 | e2e/mobile-responsive.spec.ts | tela inicial não deve ter rolagem horizontal em 390x844 | Passou | videos/37-mobile-responsive-tela-inicial-nao-deve-ter-rolagem-horizontal-em-390x844-passou.webm | traces/37-mobile-responsive-tela-inicial-nao-deve-ter-rolagem-horizontal-em-390x844-passou.zip |
| 38 | e2e/mobile-responsive.spec.ts | fluxo Temperatura RDC não deve ter rolagem horizontal em 390x844 | Passou | videos/38-mobile-responsive-fluxo-temperatura-rdc-nao-deve-ter-rolagem-horizontal-em-390-passou.webm | traces/38-mobile-responsive-fluxo-temperatura-rdc-nao-deve-ter-rolagem-horizontal-em-390-passou.zip |
| 39 | e2e/mobile-responsive.spec.ts | fluxo Estoque & PVPS não deve ter rolagem horizontal em 390x844 | Passou | videos/39-mobile-responsive-fluxo-estoque-pvps-nao-deve-ter-rolagem-horizontal-em-390x84-passou.webm | traces/39-mobile-responsive-fluxo-estoque-pvps-nao-deve-ter-rolagem-horizontal-em-390x84-passou.zip |
| 40 | e2e/mobile-responsive.spec.ts | fluxo Cardápio não deve ter rolagem horizontal em 390x844 | Passou | videos/40-mobile-responsive-fluxo-cardapio-nao-deve-ter-rolagem-horizontal-em-390x844-passou.webm | traces/40-mobile-responsive-fluxo-cardapio-nao-deve-ter-rolagem-horizontal-em-390x844-passou.zip |
| 41 | e2e/negative-rdc216.spec.ts | Câmara Fria 01: 8,0°C é Não Conforme | Passou | videos/41-negative-rdc216-camara-fria-01-8-0-c-e-nao-conforme-passou.webm | traces/41-negative-rdc216-camara-fria-01-8-0-c-e-nao-conforme-passou.zip |
| 42 | e2e/negative-rdc216.spec.ts | Câmara Fria 01: 4,0°C é Conforme | Passou | videos/42-negative-rdc216-camara-fria-01-4-0-c-e-conforme-passou.webm | traces/42-negative-rdc216-camara-fria-01-4-0-c-e-conforme-passou.zip |
| 43 | e2e/negative-rdc216.spec.ts | Câmara Fria 02: 8,0°C é Não Conforme | Passou | videos/43-negative-rdc216-camara-fria-02-8-0-c-e-nao-conforme-passou.webm | traces/43-negative-rdc216-camara-fria-02-8-0-c-e-nao-conforme-passou.zip |
| 44 | e2e/negative-rdc216.spec.ts | Câmara Fria 02: 4,0°C é Conforme | Passou | videos/44-negative-rdc216-camara-fria-02-4-0-c-e-conforme-passou.webm | traces/44-negative-rdc216-camara-fria-02-4-0-c-e-conforme-passou.zip |
| 45 | e2e/negative-rdc216.spec.ts | Hot Box abaixo de 60°C gera nao_conforme | Passou | videos/45-negative-rdc216-hot-box-abaixo-de-60-c-gera-nao-conforme-passou.webm | traces/45-negative-rdc216-hot-box-abaixo-de-60-c-gera-nao-conforme-passou.zip |
| 46 | e2e/negative-rdc216.spec.ts | proteína com perda acima do limite deve ser identificada | Passou | videos/46-negative-rdc216-proteina-com-perda-acima-do-limite-deve-ser-identificada-passou.webm | traces/46-negative-rdc216-proteina-com-perda-acima-do-limite-deve-ser-identificada-passou.zip |
| 47 | e2e/negative-rdc216.spec.ts | auditoria bloqueada deve impedir edição de cardápio passado | Passou | videos/47-negative-rdc216-auditoria-bloqueada-deve-impedir-edicao-de-cardapio-passado-passou.webm | traces/47-negative-rdc216-auditoria-bloqueada-deve-impedir-edicao-de-cardapio-passado-passou.zip |
| 48 | e2e/negative-rdc216.spec.ts | baixa de estoque deve consumir primeiro o lote com validade mais próxima | Passou | videos/48-negative-rdc216-baixa-de-estoque-deve-consumir-primeiro-o-lote-com-validade--passou.webm | traces/48-negative-rdc216-baixa-de-estoque-deve-consumir-primeiro-o-lote-com-validade--passou.zip |
| 49 | e2e/rbac-security.spec.ts | Cozinheiro PIN 8100 não deve acessar o Backoffice nem visualizar valores em R$ | Passou | videos/49-rbac-security-cozinheiro-pin-8100-nao-deve-acessar-o-backoffice-nem-visual-passou.webm | traces/49-rbac-security-cozinheiro-pin-8100-nao-deve-acessar-o-backoffice-nem-visual-passou.zip |
| 50 | e2e/rbac-security.spec.ts | Atendente PIN 8200 não deve acessar o Backoffice nem visualizar valores em R$ | Passou | videos/50-rbac-security-atendente-pin-8200-nao-deve-acessar-o-backoffice-nem-visuali-passou.webm | traces/50-rbac-security-atendente-pin-8200-nao-deve-acessar-o-backoffice-nem-visuali-passou.zip |
| 51 | e2e/rbac-security.spec.ts | deve aplicar bloqueio/cooldown de 60s após 5 tentativas incorretas de PIN | Passou | videos/51-rbac-security-deve-aplicar-bloqueio-cooldown-de-60s-apos-5-tentativas-inco-passou.webm | traces/51-rbac-security-deve-aplicar-bloqueio-cooldown-de-60s-apos-5-tentativas-inco-passou.zip |
| 52 | e2e/rbac-security.spec.ts | Tela rápida não oferece acesso ao Master Admin | Passou | videos/52-rbac-security-tela-rapida-nao-oferece-acesso-ao-master-admin-passou.webm | traces/52-rbac-security-tela-rapida-nao-oferece-acesso-ao-master-admin-passou.zip |
| 53 | e2e/rbac-security.spec.ts | Drawer de desperdício fecha com Escape | Passou | videos/53-rbac-security-drawer-de-desperdicio-fecha-com-escape-passou.webm | traces/53-rbac-security-drawer-de-desperdicio-fecha-com-escape-passou.zip |
| 54 | e2e/rbac-security.spec.ts | Modal de importação fecha com Escape | Passou | videos/54-rbac-security-modal-de-importacao-fecha-com-escape-passou.webm | traces/54-rbac-security-modal-de-importacao-fecha-com-escape-passou.zip |

## Como consultar as evidências

Os caminhos acima são relativos à pasta `evidencias-qa1`.

- Relatório HTML: `npx playwright show-report evidencias-qa1/html-report`
- Trace: `npx playwright show-trace evidencias-qa1/traces/NOME.zip`
- Vídeos: abrir os arquivos .webm no navegador

## Observações

- 4 testes de API falharam porque as credenciais do Supabase HML não estavam disponíveis na máquina local. Essas falhas não indicam, por si só, defeito no sistema.
- 16 testes foram ignorados e não validam as tabelas nesta execução. Devem ser executados quando houver a chave.
- O teste E2E de Requisição D-1 falhou ("Não foi possível identificar a nova requisição"). A causa ainda não foi confirmada.
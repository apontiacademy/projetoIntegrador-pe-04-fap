# language: pt
Funcionalidade: Regressao Unificada GastroCore ERP v0.4.0 (Squad QA-4 — Sprints 1 a 4)
  Como engenheiro de qualidade do Squad QA-4
  Quero validar as regras puras de negocio, contratos PostgREST (15 tabelas) e fluxos E2E Dual-Shell
  Para garantir seguranca RBAC/PIN, conformidade sanitaria RDC 216 e estabilidade no merge para staging

  Cenario: [Sprint 1 / Unit] Calculo de Fator de Correcao, Margem, PVPS, Cubas GN e RDC 216
    Dado que as funcoes puras do dominio UAN estao carregadas
    Quando avalio FC/FCoc, semaforo de margem/CMV, consumo PVPS, Modo Cubas GN e termometria RDC 216
    Entao os calculos retornam os limites exatos definidos na especificacao SRS v5.0

  Cenario: [Sprint 2 / API] Contratos PostgREST das 15 tabelas com ciclo AAR e projecao segura
    Dado que possuo credenciais validas de leitura/escrita no Supabase HML
    Quando consulto e persisto registros temporarios nas 15 tabelas do schema v0.4.0 com teardown
    Entao os contratos JSON sao respeitados e nenhum password_hash ou PIN e exposto em app_users

  Cenario: [Sprint 3 / E2E] Isolamento Dual-Shell RBAC/PIN, Termometria 4 C vs 8 C e Mobile 390x844
    Dado que acesso o ambiente Lab ou HML via PIN operacional ou Backoffice
    Quando valido acesso de cozinheiro/atendente, termometria fria/quente, fila KDS e viewport mobile
    Entao os fluxos conformes passam e eventuais falhas conhecidas do ambiente ficam sinalizadas via test.fail()

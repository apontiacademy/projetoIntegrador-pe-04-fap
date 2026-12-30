# APONTI - RESIDÊNCIA EM TESTE DE SOFTWARE | SQUAD QA-5 <br> RELATÓRIO INDIVIDUAL - PROJETO GASTROCORE ERP <br> Sprints 1 a 4 — Camaragibe/PE, 2026

## IDENTIFICAÇÃO
- **Nome:** Kalleby Esdras Aguiar de Lima
- **Área de atuação:** Quality Assurance (QA) — Testes Unitários, E2E (Playwright/TypeScript), Testes Negativos (RDC 216) e CI/CD (GitHub Actions)
- **Projeto:** GastroCore – Projeto Integrador FAP 2026
- **Squad:** QA-5
- **Ambientes:** lab.gastrocore.cesic.com.br e hml.gastrocore.cesic.com.br

## SPRINT 1 – INTEGRANTE 5 (RDC 216 E MARGEM)
- **Atividades realizadas:** Implementação e execução de testes unitários com Vitest voltados às regras de margem, estoque, precificação e utilitários de kiosk (kalleby-rdc216-margem-unit: menuMath.test.ts, stockRules.test.ts, pricingStrategy.test.ts e kioskUtils.test.ts).
- **Resultados:** Todos os testes unitários passaram sem bugs ou falhas encontradas (5 em menuMath, 7 em stockRules, 6 em pricingStrategy e 6 em kioskUtils — totalizando 24 testes aprovados).

## SPRINT 2 – INTEGRANTE 3 (TESTES E2E DO KDS E PRODUÇÃO)
- **Atividades realizadas:** Desenvolvimento da suíte E2E em Playwright com TypeScript sob o padrão Page Object Model (POM), em tests/squads/qa-5/e2e/kalleby-KDS-Producao-E2E/specs/kds.spec.ts, cobrindo 6 cenários: fila KDS sem R$, transição de status (Iniciar → Finalizar), POP Drawer sem R$, balança em kg, termometria RDC 216 e despensa rápida sem R$.
- **Resultados:** Suíte integrada à configuração unificada do squad (e2e-kds) e validada sem bugs encontrados. Evidência: branch sprint-2/qa-5/kalleby | PR #98 (13 commits, 22 arquivos alterados, +1.526/-1 linhas).

## SPRINT 3 – CÂMARA FRIA E HOT BOX (TESTES NEGATIVOS RDC 216)
- **Atividades realizadas:** Criação dos testes E2E negativos em Page Object Model para validação térmica conforme a RDC 216 (kalleby-negative-rdc216.spec.ts): Câmara Fria a 4,0 °C (Conforme), Câmara Fria a 8,0 °C (desvio crítico / Não Conforme) e Hot Box abaixo de 60 °C (desvio térmico).
- **Resultados:** Todos os cenários passaram sem bugs encontrados (3 passed em 6,2s). Evidência: branch sprint-3/qa-5/kalleby | PR #138 mesclado em sprint-3/qa-5/negative-rbac-mobile (commit 47fe25f, 2 arquivos alterados, +133 linhas).

## SPRINT 4 – CI GATE (GITHUB ACTIONS)
- **Atividades realizadas:** Atualização da trava HOSTS_PERMITIDOS em playwright.config.ts para autorizar HML mantendo produção bloqueada; expansão de tests/squads/qa-5/ci/qa-5-gate.yml cobrindo Unit (Vitest), API (PostgREST), Segurança/RBAC, Happy Path e Negativos (RDC 216, Auditoria/PVPS e Regras Sanitárias); mapeamento dos 4 GitHub Secrets obrigatórios (SUPABASE_HML_URL, SUPABASE_HML_ANON_KEY, E2E_ADMIN_PASSWORD e E2E_KDS_CHEF_PASSWORD).
- **Resultados e evidências:** Validação local 100% aprovada (Vitest: 21 arquivos / 330 passed; Playwright --list sem erros; e2e-kalleby-rdc216: 3 passed). git diff --check limpo. Evidência: branch sprint-4/qa-5/kalleby | PR #194 mesclado em sprint-4/qa-5/ci-gate-relatório-final (commit 5568802, 2 arquivos alterados, +12.249/-107 linhas).

## RESUMO CONSOLIDADO PARA APRESENTAÇÃO

Sprint | Função Escopo | Tipo de Teste | Evidência/Status
--------|-------|-------|---------
Sprint 1 | Integrante 5 — RDC 216 e Margem | Unitários (Vitest) | 24/24 passed · Sem bugs
Sprint 2 | Integrante 3 — KDS e Produção | E2E (Playwright/POM) | PR #98 · 6 cenários · Sem bugs
Sprint 3 | Câmara Fria (4°C/8°C) e Hot Box <60°C | E2E Negativos (RDC 216) | PR #138 (47fe25f) · 3/3 passed
Sprint 4 | CI Gate e suporte a HML | CI/CD (GitHub Actions) | PR #194 (5568802) · 330 unit passed

## DIFICULDADES E APRENDIZADOS
A principal dificuldade técnica ocorreu na execução local do Playwright após o npm ci, quando o Chromium não estava instalado no cache local ('Executable doesn't exist'), sendo resolvida com npx playwright install chromium sem alterar o package-lock.json da equipe. Como aprendizados, destacam-se a separação entre dependências npm e binários de navegador, o uso seguro de GitHub Secrets em pipelines de CI/CD e a proteção do ambiente de produção por meio da trava HOSTS_PERMITIDOS.

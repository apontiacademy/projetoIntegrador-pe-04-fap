# APONTI – RESIDÊNCIA EM TESTE DE SOFTWARE
# RELATÓRIO INDIVIDUAL – PROJETO GASTROCORE ERP

**Registro de atividades · Sprints 1 a 4 · Camaragibe/PE · 2026**

## Identificação

| Informação | Descrição |
|---|---|
| **Nome** | Kalleby Esdras Aguiar de Lima |
| **GitHub**| [Kesdras](https://github.com/Kesdras) |
| **Área de atuação** | Quality Assurance (QA) – Testes Unitários, E2E (Playwright/TypeScript), Testes Negativos (RDC 216) e CI/CD (GitHub Actions) |
| **Projeto** | GastroCore – Projeto Integrador FAP 2026 |
| **Squad** | QA-5 |
| **Ambientes** | `lab.gastrocore.cesic.com.br` e `hml.gastrocore.cesic.com.br` |

---

## 1. Sprint 1 – Integrante 5: RDC 216 e margem

### Atividades realizadas

Implementação e execução de testes unitários com Vitest voltados às regras de margem, estoque, precificação e utilitários de kiosk.

Arquivos desenvolvidos:

- `menuMath.test.ts`
- `stockRules.test.ts`
- `pricingStrategy.test.ts`
- `kioskUtils.test.ts`

Os arquivos pertencem à estrutura `kalleby-rdc216-margem-unit`.

### Resultados

Todos os testes unitários passaram sem bugs ou falhas encontradas.

| Arquivo | Testes aprovados |
|---|---:|
| `menuMath.test.ts` | 5 |
| `stockRules.test.ts` | 7 |
| `pricingStrategy.test.ts` | 6 |
| `kioskUtils.test.ts` | 6 |
| **Total** | **24** |

**Resultado geral:** 24/24 testes aprovados.

---

## 2. Sprint 2 – Integrante 3: Testes E2E do KDS e Produção

### Atividades realizadas

Desenvolvimento da suíte E2E em Playwright com TypeScript sob o padrão Page Object Model (POM), no arquivo:

`tests/squads/qa-5/e2e/kalleby-KDS-Producao-E2E/specs/kds.spec.ts`

Foram desenvolvidos 6 cenários:

1. Fila KDS sem R$.
2. Transição de status (Iniciar → Finalizar).
3. POP Drawer sem R$.
4. Balança em kg.
5. Termometria RDC 216.
6. Despensa rápida sem R$.

### Resultados

Suíte integrada à configuração unificada do squad (`e2e-kds`) e validada sem bugs encontrados.

### Evidências

- **Branch:** `sprint-2/qa-5/kalleby`.
- **PR:** #98.
- **Alterações:** 13 commits, 22 arquivos alterados.
- **Linhas:** +1.526 / -1.

---

## 3. Sprint 3 – Câmara Fria e Hot Box: Testes negativos RDC 216

### Atividades realizadas

Criação dos testes E2E negativos em Page Object Model para validação térmica conforme a RDC 216.

Arquivo desenvolvido:

`kalleby-negative-rdc216.spec.ts`

Foram implementados 3 cenários:

1. Câmara Fria a 4,0 °C (Conforme).
2. Câmara Fria a 8,0 °C (desvio crítico / Não Conforme).
3. Hot Box abaixo de 60 °C (desvio térmico).

### Resultados

Todos os cenários passaram sem bugs encontrados.

**Resultado da execução Playwright:**

```text
3 passed em 6,2s
```

### Evidências

- **Branch:** `sprint-3/qa-5/kalleby`.
- **PR:** #138.
- **Status:** mesclado em `sprint-3/qa-5/negative-rbac-mobile`.
- **Commit:** `47fe25f`.
- **Alterações:** 2 arquivos, +133 linhas.

---

## 4. Sprint 4 – CI Gate (GitHub Actions)

### Atividades realizadas

- Atualização da trava `HOSTS_PERMITIDOS` em `playwright.config.ts` para autorizar HML mantendo produção bloqueada.
- Expansão de `tests/squads/qa-5/ci/qa-5-gate.yml`, cobrindo:
  - Unit (Vitest).
  - API (PostgREST).
  - Segurança/RBAC.
  - Happy Path.
  - Negativos (RDC 216, Auditoria/PVPS e Regras Sanitárias).
- Mapeamento dos 4 GitHub Secrets obrigatórios:
  - `SUPABASE_HML_URL`
  - `SUPABASE_HML_ANON_KEY`
  - `E2E_ADMIN_PASSWORD`
  - `E2E_KDS_CHEF_PASSWORD`

### Resultados e evidências

Validação local 100% aprovada:

| Verificação | Resultado |
|---|---|
| Vitest | 21 arquivos / 330 testes aprovados |
| Playwright `--list` | Sem erros |
| `e2e-kalleby-rdc216` | 3 testes aprovados |
| `git diff --check` | Sem problemas |

### Evidências

- **Branch:** `sprint-4/qa-5/kalleby`.
- **PR:** #194.
- **Status:** mesclado em `sprint-4/qa-5/ci-gate-relatório-final`.
- **Commit:** `5568802`.
- **Alterações:** 2 arquivos, +12.249 / -107 linhas.

---

## 5. Resumo consolidado das atividades

| Sprint | Função / Escopo | Tipo de teste | Evidência / Status |
|---|---|---|---|
| 1 | Integrante 5 – RDC 216 e Margem | Unitários (Vitest) | 24/24 aprovados · Sem bugs |
| 2 | Integrante 3 – KDS e Produção | E2E (Playwright/POM) | PR #98 · 6 cenários · Sem bugs |
| 3 | Câmara Fria (4 °C/8 °C) e Hot Box abaixo de 60 °C | E2E Negativos (RDC 216) | PR #138 (`47fe25f`) · 3/3 aprovados |
| 4 | CI Gate e suporte a HML | CI/CD (GitHub Actions) | PR #194 (`5568802`) · 330 testes unitários aprovados |

---

## 6. Dificuldades e aprendizados

A principal dificuldade técnica ocorreu na execução local do Playwright após o `npm ci`, quando o Chromium não estava instalado no cache local, apresentando a mensagem:

```text
Executable doesn't exist
```

A situação foi resolvida com o comando:

```bash
npx playwright install chromium
```

A solução foi aplicada sem alterar o `package-lock.json` da equipe.

### Principais aprendizados

- **Dependências e navegadores:** compreensão da separação entre dependências npm e binários de navegador necessários para execução do Playwright.
- **Segurança no CI/CD:** utilização segura de GitHub Secrets em pipelines de integração contínua.
- **Proteção de ambientes:** utilização da trava `HOSTS_PERMITIDOS` para proteger o ambiente de produção e permitir a execução dos testes em HML.
- **Automação de testes:** evolução prática na criação e execução de testes unitários e E2E.
- **Git e GitHub:** experiência com branches, commits, Pull Requests e integração de alterações no projeto.

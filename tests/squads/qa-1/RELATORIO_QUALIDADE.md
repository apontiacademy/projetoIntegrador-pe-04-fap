# Relatório de Qualidade: QA-1 (GastroCore)

## 1. Matriz de bugs

**Situação:** o planejamento e os relatórios das Sprints 1 a 3 não descrevem nenhum bug confirmado. Falta conferir as anotações das sprints no Drive e as issues do repositório.

| ID | Módulo | Severidade | Passos para reproduzir | Esperado | Obtido | Evidência | Status |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

### Ponto a verificar (ainda não é bug confirmado)

| ID | Módulo | Passos | Esperado (planejamento) | Obtido (relatório Sprint 3) | Evidência |
|---|---|---|---|---|---|
| V-01 | Acesso por PIN (RBAC) | Na tela de acesso, digitar PIN incorreto 5 vezes seguidas e observar o bloqueio. Depois, tentar a 6ª vez. | Cooldown de 60 s após 5 PINs errados | "Acionado na 6ª tentativa" | `rbac-security.spec.ts` (falta print ou vídeo) |

Se o bloqueio só aparece ao tentar a 6ª vez, confirmar a regra oficial. Se ela exigir bloqueio logo após o 5º erro, registrar como bug.

### Critérios de severidade (proposta)

| Severidade | Critério |
|---|---|
| Crítica | Risco sanitário, falha de segurança ou perda de dados, sem contorno |
| Alta | Fluxo principal quebrado ou regra de negócio errada |
| Média | Falha parcial, com contorno |
| Baixa | Problema visual ou de texto, sem impacto no fluxo |

## 2. Cobertura por módulo

A contagem indica testes automatizados, não percentual de código coberto.

| Sprint | Módulo / área | Tipo | Testes | Resultado registrado |
|---|---|---|---|---|
| 1 | Regras de estoque | Unitário (Vitest) | 40 | Aprovados |
| 1 | Cálculos de cardápio | Unitário | 9 | Aprovados |
| 1 | Cálculos de receita | Unitário | 13 | Aprovados |
| 1 | Parser XML NF-e | Unitário | 11 | Aprovados |
| 1 | Estratégia de precificação | Unitário | 13 | Aprovados |
| 1 | Utilitários do kiosk | Unitário | 32 | Aprovados |
| 2 | Contratos da API Supabase (15 tabelas) | API (Playwright) | 21 | Aprovados |
| 2 | Backoffice | E2E | 10 | Aprovados |
| 2 | KDS | E2E | 5 | Aprovados |
| 3 | RDC 216, auditoria e PVPS | E2E negativo | 8 | Aprovados |
| 3 | RBAC/PIN | E2E segurança | 6 | Aprovados |
| 3 | Mobile 390x844 | E2E responsivo | 4 | Aprovados |

**Total:** 172 testes aprovados (118 unitários, 21 de API e 33 E2E), somando os resultados registrados em cada sprint, não uma execução única.

Além dos testes automatizados, a Sprint 1 mapeou em Gherkin 8 funcionalidades e 58 cenários (69 com os exemplos expandidos).

## 3. Recomendações

1. Confirmar a regra do cooldown de PIN (V-01) e ajustar o teste ou abrir o bug.
2. Guardar HTML report, traces e vídeos de cada execução. A Sprint 3 tem só a tabela de resultados no planejamento.
3. Concluir e validar o CI da Sprint 4, para rodar unitários, API e E2E a cada PR para `staging`.
4. Ampliar o teste mobile para outras telas além da inicial, Temperatura, Estoque & PVPS e Cardápio.
5. Medir a cobertura de código dos testes unitários (`vitest --coverage`).
6. Rodar a suíte completa de uma vez antes da entrega e usar esse resultado como número oficial.

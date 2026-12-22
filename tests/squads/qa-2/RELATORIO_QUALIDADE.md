# Relatório de Qualidade - Squad QA-2

Sprint 4 · Issue #52 · QA Lead: Caio Alves
Equipe: André Chagas, Camila Larissa, Marcos Cézar, Ranielle Ribeiro, Rodrigo Melo

## 1. Resumo

| Camada | Quantidade | Resultado |
|---|---|---|
| Unitários (Vitest) | 113 testes em 10 arquivos | Todos passaram |
| API (Playwright) | 16 testes | Todos passaram |
| E2E (Playwright, Chromium) | 21 testes | Todos passaram |
| `npm run lint` | - | Sem erros |
| `npm run build:hml` | - | Build ok |

Total Playwright: 37 testes passaram (execução local contra o ambiente Lab).

## 2. Como rodar

```bash
# Unitários
npx vitest run --config tests/squads/qa-2/vitest.config.ts

# API + E2E
npx playwright test --config tests/squads/qa-2/playwright.config.ts
```

O relatório HTML fica em `test-results/qa-2-playwright` (abrir `index.html`). Trace e vídeo são guardados só quando um teste falha. As evidências não são commitadas: o CI guarda como artefato.

## 3. CI

O arquivo `.github/workflows/qa-2-ci.yml` roda os testes unitários, de API e E2E em todo PR para `staging` que mexer em `tests/squads/qa-2/**`, no próprio workflow ou em `src/**`. Também pode ser rodado à mão (`workflow_dispatch`). Ao final, guarda o relatório e as evidências como artefato por 14 dias.

## 4. Cobertura por módulo

| Módulo | Responsável | Principais arquivos |
|---|---|---|
| Login, Ficha Técnica, RBAC por PIN | André | `backoffice.spec.ts`, `rbac-security-andre.spec.ts`, `supabase-contracts.spec.ts` |
| Requisição de estoque D-1, cardápio, segurança do PIN | Camila | `stock-requisitions.spec.ts`, `rbac-security-camila.spec.ts` |
| KDS e temperatura (RDC 216) | Marcos | `kds.spec.ts`, `negative-rdc216-marcos.spec.ts` |
| Compras, NF-e, Kardex, trava de auditoria | Ranielle | `negative-rdc216-ranielle.spec.ts`, `nfeXmlParser.test.ts` |
| Açougue e Cubas | Rodrigo | `negative-rdc216-rodrigo.spec.ts`, `stockRules.*.test.ts` |
| Layout mobile 390x844 | Caio | `mobile-layout.spec.ts` |

Detalhes de cada módulo estão em `relatorio/secao-*.md`. Os cenários em linguagem de negócio estão em `gherkin/`.

## 5. Matriz de bugs

Só entram aqui comportamentos que conseguimos reproduzir com teste.

| # | Título | Severidade | Passos para reproduzir | Esperado x Obtido | Evidência |
|---|---|---|---|---|---|
| 1 | Fator de correção (FC) aceita valor menor que 1 | Média | Chamar `computeFC(4, 5)` (peso bruto 4, líquido 5) | Esperado: rejeitar ou travar em 1 (o bruto não pode ser menor que o líquido). Obtido: retorna 0,8 | `unit/recipeMath.test.ts` (CT006) |
| 2 | Margem de lucro limitada em 99% sem aviso | Baixa | Calcular o preço de custo 10 com margem 100 | Esperado: avisar que a margem é inválida. Obtido: usa 99 e retorna preço 1000, sem aviso | `unit/pricingStrategy.test.ts` (CT019) |

Esses dois pontos vêm da análise feita na Sprint 1. Os testes atuais documentam o comportamento atual. Falta confirmar com o professor se é a regra desejada ou um erro.

Nos testes E2E e de API desta sprint não apareceu nenhum outro bug.

## 6. Pontos de atenção

- Os testes E2E rodam contra o Lab e gravam dados no ambiente de teste a cada execução.
- O teste de layout mobile só confere que não há rolagem horizontal. Ele passou até com tela bem estreita, então é uma checagem fraca.
- Teste que depende de dado do Lab pode quebrar quando o professor atualiza os dados (aconteceu com a requisição D-1).

## 7. Recomendações

- Deixar o CI obrigatório nos PRs para `staging`.
- Separar a pasta do relatório HTML da pasta de artefatos do Playwright, para tirar o aviso de conflito.
- Fazer os testes criarem os próprios dados em vez de depender de dados fixos do Lab.
- Adicionar um E2E para Cubas (hoje só existe teste unitário do cálculo de peso).
- Melhorar o teste de mobile para conferir também que os botões estão visíveis e clicáveis.
- Confirmar com o professor as regras de FC menor que 1 e da margem de 99%.

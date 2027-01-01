# APONTI - RESIDÊNCIA EM TESTE DE SOFTWARE | QA-5 <br> RELATÓRIO INDIVIDUAL - PROJETO GASTROCORE ERP

## IDENTIFICAÇÃO

| Informação | Descrição |
|---|---|
| **Nome:** |	Paulo Henrique da Luz | 
| **GitHub:** | [paulohluzz](https://github.com/paulohluzz) |
| **Área de atuação:** | Testes e Qualidade de Software |
| **Projeto:** | GastroCore – Projeto Integrador FAP 2026 |
| **Squad:** | QA-5 |

---

## 1. Sprint 1 – Testes unitários e cenários Gherkin

### Atividades realizadas

Criei cenários Gherkin e testes unitários relacionados às regras de Requisição D-1 e Cubas GN, incluindo cálculos e validações. Também acompanhei manualmente o fluxo de entrega e a validação de quantidade devolvida.

### Resultados

A suíte unitária da Requisição D-1 e Cubas GN continha 13 cenários. Nos testes manuais, a entrega integral resultou em saldo pendente zero; a tentativa de devolver quantidade acima da separada foi bloqueada pela interface.

**Evidências:** commits `5feddc1` e `7d67086`; PR #68.

---

## 2. Sprint 2 – Ampliação de testes unitários com Vitest

### Atividades realizadas

Ampliei os testes unitários das regras de receitas e fichas técnicas, fator de correção e perdas, consumo e estoque. Configurei Vitest dentro da pasta exclusiva da QA-5 para executar a suíte do squad.

### Resultados

Os testes adicionados passaram: 9 testes em 3 arquivos. A regressão da suíte QA-5 também passou com 141 testes em 16 arquivos. Foram incluídos casos de borda de cálculo e entradas inválidas.

**Evidências:** commits `7e8f98f` e `6b9dd5c`; PR #99.

**Comando utilizado:**

```bash
npx vitest run --config tests/squads/qa-5/vitest.config.ts
```

---

## 3. Sprint 3 – Regras sanitárias e fechamento com Escape

### Atividades realizadas

Criei testes E2E para validar a classificação de quebra de proteína acima do limite da categoria e o fechamento do modal de beneficiamento ao pressionar Escape.

### Resultados

Os dois testes E2E passaram. A validação manual confirmou que a quebra acima do limite é indicada na tela e que Escape fecha o modal.

**Evidências:** commit `7c40e19`; PR #139.

**Resultado da execução Playwright:**

```text
2 passed
```

---

## 4. Sprint 4 – Matriz de bugs e relatório de qualidade

### Atividades realizadas

Consolidei no relatório da QA-5 a matriz de achados, resultados de execução, cobertura disponível e recomendações. Registrei evidências de unitários, build HML, E2E, responsividade e contratos de API informados pela equipe.

### Resultados

A suíte unitária QA-5 passou com 141 testes em 16 arquivos e o build HML concluiu.

A execução mobile em 390×844 passou com 5 testes.

Nas execuções E2E de Backoffice/KDS/RDC, 19 de 28 passaram; as falhas observadas envolveram principalmente seletores/expectativas e não foram confirmadas como bugs funcionais.

Na suíte Auditoria/PVPS, 6 de 8 passaram; houve erro no helper BancoSimulado (`Response has been disposed`), sem confirmação de defeito do produto.

A equipe também registrou 29/29 contratos de API somente leitura passando; esse resultado foi informado pelo integrante responsável pela API e não corresponde a uma execução pessoal minha.

O relatório documenta achados de segurança confirmados e divergências de requisito que precisam de decisão do Tech Lead.

**Evidências:** `tests/squads/qa-5/RELATORIO_QUALIDADE.md`; commit `3bbdd50`; PR #184.

### Observações sobre execução

- `npm run lint` apresentou erros em arquivos de outros squads, sem erro identificado nos arquivos QA-5.
- O build exibiu avisos de configuração/tamanho de bundle, mas terminou com sucesso.

---

## 5. Principais módulos e tipos de teste

### Módulos

- Requisição D-1;
- Estoque e PVPS;
- Cubas GN;
- Receitas e fichas técnicas;
- Fator de correção e perdas;
- Beneficiamento de proteínas;
- Auditoria de desperdício;
- Backoffice;
- KDS.

### Tipos de teste realizados

- Testes unitários com Vitest;
- Cenários Gherkin;
- Testes E2E com Playwright;
- Validações manuais de interface;
- Consolidação de resultados de API e segurança da equipe.

---

## 6. Dificuldades e aprendizados

Foi necessário distinguir falhas de automação, como seletores e helper de simulação, de defeitos reais do produto.

Aprendi a validar resultados esperados com dados concretos, registrar evidências reproduzíveis e separar resultados executados pessoalmente daqueles reportados por outro integrante.

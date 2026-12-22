# Seção do relatório - Marcos Cézar

## Módulo
KDS e temperatura (RDC 216).

## 1. Cobertura

| Arquivo | O que testa |
|---|---|
| `e2e/kds.spec.ts` | Valida o fluxo do KDS no chão de fábrica (visualização e atualização das filas de produção por praça). |
| `e2e/negative-rdc216-marcos.spec.ts` | Valida as regras térmicas negativas e de controle da RDC 216: Câmara Fria 01 (Proteínas) a 8,0 °C (desvio crítico / não conforme) e a 4,0 °C (conforme RDC 216), além do Hot Box abaixo de 60 °C (55 °C) exibindo desvio crítico e gravando `is_compliant: false` na tabela `temperature_logs` do Supabase. |

## 2. Bugs encontrados
Nenhum bug encontrado. Foram testados os cenários de fila de produção do KDS e as regras de conformidade e desvio crítico da RDC 216 para Câmara Fria 01 (Proteínas) e Expedição Hot Box Transportada, tanto na validação em tela quanto na persistência na tabela `temperature_logs`.

## 3. Recomendações
- Padronizar na documentação interna da squad a coluna de ordenação `recorded_at` da tabela `temperature_logs` para evitar erros de consulta em testes de API/REST.
- Incluir no CI (ou na suíte de regressão) a validação da persistência de temperatura para os demais equipamentos frios e quentes (`Câmara Fria 02`, `Balcão Térmico` e `Balcão Refrigerado Saladas`).
- Separar o diretório do relatório HTML do diretório de artefatos (`test-results`) em `tests/squads/qa-2/playwright.config.ts` para eliminar o aviso de conflito de pastas durante a execução local.

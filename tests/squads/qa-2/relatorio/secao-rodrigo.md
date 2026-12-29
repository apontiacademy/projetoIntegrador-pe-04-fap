# Seção do relatório – Rodrigo

## Módulo
Açougue e Cubas

## 1. Cobertura

| Arquivo | O que testa |
|---|---|
| `e2e/negative-rdc216-rodrigo.spec.ts` | Beneficiamento de proteínas no açougue com perda acima da meta e status `Acima do Limite`. |
| `unit/stockRules.acougue-compras.test.ts` | Regras de compras e NF-e do açougue. |
| `unit/stockRules.cubas.test.ts` | Cálculo de peso das cubas (`calculateGastronormWeight`) e casos zerados/inválidos. |
| `gherkin/acougue-compras-nfe.feature` | Cenários de compras e NF-e do açougue. |

## 2. Bugs encontrados
Nenhum bug encontrado nos testes que olhei de açougue e cubas.

## 3. Recomendações
- Rodar esses testes no CI antes de fechar a sprint, para evitar que alterações em outras partes do sistema quebrem o que já está funcionando.
- Adicionar um teste E2E simples para cubas, já que para o açougue já temos o E2E, mas para cubas hoje só existe teste unitário do cálculo de peso.
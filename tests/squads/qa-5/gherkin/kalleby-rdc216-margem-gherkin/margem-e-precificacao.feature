# language: pt
# Fontes: menuMath.ts (calculateDayCost, getMarginColor, getCmvColor, syncRecipeCostsWithIngredients), pricingStrategy.ts (RealGrossMarginStrategy, MarkupMultiplierStrategy, FixedContractPriceStrategy, PricingEngine) e telas Cardápio & Compras / Fichas Técnicas.
# Regras aplicadas:
#   Deduplicação: calculateDayCost deduplica IDs de receitas entre categorias do plano diário antes de somar costPerPortion.
#   Semáforo de margem: > 55% Verde ("emerald") | 30% a 55% Âmbar ("amber") | < 30% Vermelho ("rose").
#   Semáforo de CMV: <= 32% Verde ("emerald") | 32,1% a 36% Âmbar ("amber") | > 36% Vermelho ("rose").
#   Margem bruta real: preco = custo / (1 - margem/100), com margem alvo limitada entre 0% e 99% e retorno 0 para custo/preço <= 0.

@margem @precificacao @cmv
Funcionalidade: Cálculo de custo diário, semáforos de margem e CMV e precificação
  Como analista financeiro ou responsável por margem e precificação no GastroCore
  Quero validar a deduplicação de receitas, as faixas dos semáforos, a sincronização de custos e as estratégias de margem
  Para garantir confiabilidade nos indicadores de rentabilidade e formação de preço

  @smoke @limite
  Cenário: Deduplicar receita repetida entre categorias no cálculo do custo do dia
    Dado que um plano diário contém uma mesma receita listada em mais de uma categoria com custo por porção de "R$ 10,00" e outra receita de "R$ 5,00" para "100" PAX a "R$ 30,00" por PAX
    Quando o cálculo de custo do dia é executado
    Então a receita duplicada deve ser somada apenas uma vez no custo por PAX ("R$ 15,00")
    E o custo total do dia deve ser "R$ 1.500,00", a receita total "R$ 3.000,00" e a margem "50%"

  @validacao @limite
  Cenário: Retornar margem 0% quando a receita total do dia é zero ou negativa
    Dado que um plano diário possui "50" PAX planejados e preço contratado por PAX igual a "R$ 0,00"
    Quando o cálculo de custo do dia é executado
    Então a receita total do dia deve ser "R$ 0,00"
    E a margem percentual calculada deve ser "0%"

  @semaforo @limite
  Esquema do Cenário: Classificar semáforo de margem nas faixas e limites definidos
    Dado que o percentual de margem calculado é <margem>
    Quando a classificação do semáforo de margem é avaliada
    Então a faixa resultante deve ser "<faixa>"

    Exemplos:
      | margem | faixa    | observacao               |
      | 80,7   | Verde    | acima de 55%             |
      | 55,1   | Verde    | primeiro valor > 55%     |
      | 55,0   | Âmbar    | limite superior em 30–55 |
      | 30,0   | Âmbar    | limite inferior em 30–55 |
      | 29,9   | Vermelho | abaixo de 30%            |
      | 0,9    | Vermelho | margem baixa             |

  @semaforo @limite
  Esquema do Cenário: Classificar semáforo de CMV nas faixas e limites definidos
    Dado que o percentual de CMV calculado é <cmv>
    Quando a classificação do semáforo de CMV é avaliada
    Então a faixa resultante deve ser "<faixa>"

    Exemplos:
      | cmv  | faixa    | observacao          |
      | 32,0 | Verde    | limite <= 32%       |
      | 32,1 | Âmbar    | acima de 32%        |
      | 36,0 | Âmbar    | limite <= 36%       |
      | 36,1 | Vermelho | acima de 36%        |

  Cenário: Sincronizar custos e preço sugerido da ficha técnica ao alterar custo do insumo
    Dado que uma ficha técnica possui "10" porções de rendimento, margem alvo de "50%" e um insumo de "1 kg" com custo unitário de "R$ 20,00"
    Quando o custo unitário do insumo é atualizado no estoque para "R$ 40,00" e a sincronização é executada
    Então o custo total da ficha técnica deve passar para "R$ 40,00", o custo por porção para "R$ 4,00" e o preço sugerido para "R$ 8,00"

  @limite @validacao
  Esquema do Cenário: Calcular preço e margem bruta comercial real respeitando limites e casos inválidos
    Dado que o custo base é <custo> e o parâmetro informado é <parametro>
    Quando a estratégia de margem bruta comercial real calcula o preço ou a margem
    Então o resultado deve aplicar a fórmula [custo / (1 - margem/100)], limitar a margem alvo entre "0%" e "99%" e retornar "0" quando custo ou preço de venda for menor ou igual a "0"

    Exemplos:
      | custo | parametro | resultado_esperado | tipo_calculo |
      | 10    | 60        | 25                 | preco        |
      | 0     | 50        | 0                  | preco        |
      | -5    | 50        | 0                  | preco        |
      | 10    | -10       | 10                 | preco        |
      | 10    | 150       | 1000               | preco        |
      | 10    | 25        | 60                 | margem       |
      | 10    | 0         | 0                  | margem       |
      | 0     | 25        | 0                  | margem       |
# language: pt

Funcionalidade: Cardápio e indicadores

  Contexto:
    Dado que estou no Backoffice
    E o tema claro está ativado

  @CT113
  Cenário: Montar o cardápio do dia e visualizar o custo
    Dado que existem receitas cadastradas
    Quando adiciono receitas às categorias do cardápio do dia
    Então o sistema deve calcular o custo por pessoa
    E apresentar o custo total do dia

  @CT114
  Esquema do Cenário: Exibir a cor correta para a margem
    Dado que estou visualizando a margem no Dashboard e no Planejamento
    Quando a margem apresenta o valor de <margem> por cento
    Então o indicador deve apresentar a cor <cor>

    Exemplos:
      | margem | cor     |
      | 55     | amber   |
      | 55.01  | emerald |
      | 30     | amber   |
      | 29.99  | rose    |

  @CT115
  Esquema do Cenário: Exibir a cor correta para o CMV
    Dado que estou visualizando o CMV no Dashboard e no Planejamento
    Quando o CMV apresenta o valor de <cmv> por cento
    Então o indicador deve apresentar a cor <cor>

    Exemplos:
      | cmv   | cor     |
      | 32    | emerald |
      | 32.01 | amber   |
      | 36    | amber   |
      | 36.01 | rose    |
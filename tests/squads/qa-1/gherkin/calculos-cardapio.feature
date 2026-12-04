# language: pt
Funcionalidade: Cálculos de cardápio e classificação de margem e CMV
  Como responsável pela operação do cardápio
  Quero calcular o custo diário do cardápio e classificar margem e CMV
  Para garantir que os valores e alertas estejam corretos

  Contexto:
    Dado que estou no ambiente de testes do portal Aponti com acesso às regras de cardápio

  Cenário: Calcular custo diário com itens válidos
    Dado que existem itens no cardápio com custo unitário e quantidade definidos
    Quando o custo diário é calculado
    Então o resultado deve corresponder à soma dos custos dos itens

  Cenário: Calcular custo diário sem itens ou com quantidades zeradas
    Dado que não há itens no cardápio ou todas as quantidades são zero
    Quando o custo diário é calculado
    Então o resultado deve ser zero

  Esquema do Cenário: Classificar indicador de margem
    Dado que uma margem percentual de <margem> é avaliada
    Quando a classificação de margem é calculada
    Então o indicador deve corresponder a "<categoria>"

    Exemplos:
      | margem | categoria |
      | 35     | saudavel  |
      | 18     | atencao   |
      | 5      | critica   |

  Esquema do Cenário: Classificar indicador de CMV
    Dado que um percentual de CMV de <cmv> é avaliado
    Quando a classificação de CMV é calculada
    Então o indicador deve corresponder a "<categoria>"

    Exemplos:
      | cmv | categoria |
      | 22  | saudavel |
      | 32  | atencao  |
      | 45  | critica  |

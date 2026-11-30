# language: pt

Funcionalidade: Fichas técnicas e precificação

  Contexto:
    Dado que estou no Backoffice
    E estou na tela de Banco de Receitas

  @CT026
  Esquema do Cenário: Calcular o fator de correção do insumo
    Dado um insumo com peso bruto de <bruto> kg
    Quando informo o peso líquido de <liquido> kg
    Então o FC exibido deve ser <fc>

    Exemplos:
      | bruto | liquido | fc   |
      | 1.2   | 1       | 1.2  |
      | 5     | 4       | 1.25 |
      | 5     | 0       | 1    |

  @CT027
  Cenário: Calcular o fator de cocção da receita
    Dado uma receita com peso cru limpo de 1 kg
    Quando informo o peso cozido de 0.7 kg
    Então o fator de cocção exibido deve ser 0.7

  @CT028
  Esquema do Cenário: Calcular o custo por porção
    Dado uma receita com custo total de R$ <custo>
    Quando o rendimento é de <porcoes> porções
    Então o custo por porção deve ser R$ <custo_porcao>

    Exemplos:
      | custo | porcoes | custo_porcao |
      | 100   | 20      | 5            |
      | 100   | 0       | 0            |

  @CT029
  Esquema do Cenário: Sugerir o preço de venda pela margem bruta
    Dado uma receita com custo por porção de R$ 10
    Quando defino a margem alvo de <margem>%
    Então o preço sugerido deve ser R$ <preco>

    Exemplos:
      | margem | preco   |
      | 0      | 10      |
      | 30     | 14.29   |
      | 99     | 1000    |
      | 100    | 1000    |


# language: pt

Funcionalidade: Consulta de fichas técnicas de receitas
  Como usuário do GastroCore
  Quero consultar as fichas técnicas das receitas
  Para conhecer seus ingredientes, rendimento e informações de preparo

  Cenário: Consultar as fichas técnicas disponíveis
    Dado que existem fichas técnicas cadastradas
    Quando o usuário acessar a área de fichas técnicas
    Então o sistema deve apresentar as receitas disponíveis
    E deve exibir o nome e a categoria de cada receita

  Cenário: Visualizar os dados principais de uma receita
    Dado que existe uma ficha técnica cadastrada
    Quando o usuário abrir os detalhes dessa receita
    Então o sistema deve apresentar o rendimento em porções
    E deve apresentar o tamanho da porção em gramas
    E deve apresentar o tempo de preparo
    E deve apresentar o método de preparo

  Cenário: Consultar os ingredientes e seus pesos
    Dado que existe uma ficha técnica com ingredientes cadastrados
    Quando o usuário abrir os detalhes da receita
    Então o sistema deve apresentar a lista de ingredientes
    E deve exibir o peso bruto e o peso líquido de cada ingrediente
    E deve apresentar o fator de correção de cada ingrediente

  Cenário: Consultar informações financeiras com permissão
    Dado que o usuário possui permissão para visualizar informações financeiras
    E existe uma ficha técnica com dados de custos cadastrados
    Quando o usuário abrir os detalhes da receita
    Então o sistema deve apresentar o custo total da receita
    E deve apresentar o custo por porção
    E deve apresentar o percentual de margem

  Cenário: Restringir informações financeiras sem permissão
    Dado que o usuário não possui permissão para visualizar informações financeiras
    E existe uma ficha técnica com dados de custos cadastrados
    Quando o usuário abrir os detalhes da receita
    Então o sistema não deve apresentar os valores financeiros
    E deve apresentar o fator de cocção da receita

  Cenário: Calcular a perda de peso da carne após a limpeza
    Dado que uma carne possui peso bruto de 10 kg
    E após a limpeza apresenta peso líquido de 8 kg
    Quando o sistema calcular o fator de correção
    Então o fator de correção deve ser 1.25
    E a perda de peso deve ser de 2 kg
    E o percentual de perda deve ser de 20%

  Cenário: Calcular a alteração do peso da carne após o cozimento
    Dado que uma carne possui peso limpo cru de 8 kg
    E após o cozimento apresenta peso de 6 kg
    Quando o sistema calcular o fator de cocção
    Então o fator de cocção deve ser 0.75
    E a redução de peso deve ser de 2 kg

  Cenário: Calcular o custo por porção de uma receita
    Dado que uma receita possui custo total de 240 reais
    E rendimento de 40 porções
    Quando o sistema calcular o custo por porção
    Então o custo de cada porção deve ser de 6 reais
    
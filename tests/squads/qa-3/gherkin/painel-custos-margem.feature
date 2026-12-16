# language: pt
Funcionalidade: Consultar precificação, margem, CMV e desperdício no Backoffice
  Contexto:
    Dado que o ambiente local contém as três unidades piloto
    E que a data de referência do painel é 27 de novembro de 2026

  Cenário: F1 - Consultar a prévia da proposta B2B
    Dado que a proposta da HOSP-02 prevê 120 pessoas e margem-alvo de 45%
    E que os custos por pessoa são R$ 14,00 de matéria-prima e R$ 2,20 de descartáveis
    E que os custos fixos são R$ 450,00 de equipe e R$ 280,00 de logística
    Quando Beatriz consulta a prévia em Nova Proposta B2B
    Então vê R$ 40,52 por pessoa e R$ 4.861,82 no total

  Cenário: F2 - Conciliar o detalhamento financeiro com o turno do cardápio
    Dado que Beatriz consulta o período Hoje da HOSP-02
    Quando abre o detalhamento de Margem Bruta & CMV
    Então vê receita prevista de R$ 5.953,50, custo de R$ 3.805,20 e 315 PAX
    E vê CMV de 63,9% e margem de 36,1%
    Quando abre o planejador e consulta o almoço da sexta-feira
    Então vê a mesma margem de 36,1% nesse turno

  Cenário: F3 - Conciliar o desperdício consolidado
    Dado que Juliana consulta Todas as Cozinhas no período Hoje
    Quando compara as três linhas de desempenho com o cartão de desperdício
    Então o desperdício consolidado equivale à soma dos quilos das três unidades

  Cenário: F4 - Filtrar a IND-01 a partir da visão da rede
    Dado que Juliana identifica margem, CMV e desperdício da IND-01 na tabela da rede
    Quando seleciona a IND-01 mantendo o período
    Então a tabela apresenta somente a unidade selecionada
    E os indicadores correspondem aos valores observados para a IND-01 na rede

  Cenário: F5 - Conferir os indicadores pelos perfis Gerente e Financeiro
    Dado que Carlos e Juliana consultam a IND-01 com os mesmos dados e período
    Quando cada perfil abre o Painel Executivo
    Então ambos veem a mesma margem, o mesmo CMV e o mesmo desperdício da unidade

# language: pt
Funcionalidade: Consultar o planejamento e a necessidade semanal de compras
  Contexto:
    Dado que a nutricionista Beatriz consulta Cardápio & Compras na HOSP-02
    E que a semana selecionada vai de 23 a 29 de novembro de 2026

  Cenário: C1 - Consultar os turnos de segunda-feira
    Dado que há almoço para 320 pessoas e jantar para 280 na segunda-feira
    Quando Beatriz abre a visão Dia para 23 de novembro
    Então vê o almoço com 320 PAX e o jantar com 280 PAX
    E cada turno apresenta custo por pessoa e margem

  Cenário: C2 - Conferir o mesmo almoço na consulta e na edição
    Dado que o cartão de almoço de segunda apresenta o custo por pessoa e a margem
    Quando Beatriz abre Editar nesse turno
    Então o custo estimado por refeição corresponde ao custo no cartão
    E a margem bruta projetada corresponde à margem no cartão

  Cenário: C3 - Consultar um dia sem refeição planejada
    Dado que não há turnos cadastrados para domingo
    Quando Beatriz seleciona 29 de novembro na visão Dia
    Então vê a mensagem "Nenhum turno cadastrado para 2026-11-29."

  Cenário: C4 - Apurar a falta de frango para a semana
    Dado que o peso bruto necessário de frango é 429,4 kg e o saldo é 420 kg
    Quando Beatriz consulta a Explosão de Insumos
    Então a linha do frango indica comprar mais 9,4 kg

  Cenário: C5 - Reconhecer o saldo suficiente para a batata
    Dado que a semana exige 103,2 kg de batata e há 310 kg em estoque
    Quando Beatriz consulta a Explosão de Insumos
    Então a linha da batata apresenta o status "Estoque Suficiente"

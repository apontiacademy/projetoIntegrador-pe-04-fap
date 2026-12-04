# language: pt
Funcionalidade: Registrar pesagem de desperdício por Cubas GN

  Cenário: Registrar o peso calculado na tela administrativa de desperdício
    Dado que abri o formulário de pesagem e ativei o Modo Cubas GN
    E que preenchi o nome do item e os demais dados obrigatórios
    Quando informo 1,5 cuba e um peso médio de 2,5 kg por cuba
    Então a prévia "Peso Calculado" mostra 3,75 kg
    Quando confirmo o registro
    Então o histórico mostra uma pesagem de 3,75 kg para o item

  Cenário: Impedir o registro administrativo com peso médio igual a zero
    Dado que abri o formulário de pesagem e ativei o Modo Cubas GN
    E que preenchi o nome do item e os demais dados obrigatórios
    Quando informo 2 cubas e um peso médio de 0 kg por cuba
    Então a prévia "Peso Calculado" mostra 0,00 kg
    Quando tento confirmar o registro
    Então o formulário indica que o peso médio por cuba deve ser de pelo menos 0,1 kg
    E nenhuma pesagem é adicionada ao histórico

  Cenário: Registrar meia cuba no quiosque de pesagem
    Dado que estou no Modo Cubas GN no quiosque de pesagem
    Quando seleciono 1 cuba e aciono "- 0,5 Cuba"
    E seleciono o peso médio de 2,5 kg por cuba
    Então o visor mostra um peso total de 1,25 kg
    Quando seleciono "Registrar Pesagem"
    Então o quiosque confirma o registro de 1,25 kg
    E o histórico da Auditoria de Perdas mostra a pesagem de 1,25 kg para o item

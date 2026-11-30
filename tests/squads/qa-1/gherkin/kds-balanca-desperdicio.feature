
# language: pt

Funcionalidade: Registro de desperdício na Balança do KDS
  Como operador autenticado no KDS
  Quero registrar as perdas de alimentos
  Para acompanhar o desperdício da unidade

  Contexto:
    Dado que estou autenticado no KDS
    E acesso a funcionalidade Balança Desperdício

  Cenário: Registrar desperdício no modo Cubas (GN)
    Dado que estou no modo Cubas (GN)
    E a quantidade selecionada é de 2 cubas
    E o peso médio configurado é de 3 kg por cuba
    Quando seleciono Registrar Pesagem
    Então o sistema registra 6,0 kg de desperdício
    E apresenta uma estimativa de 15 refeições perdidas
    E apresenta a confirmação do registro

  Cenário: Incrementar o peso no modo Peso Direto
    Dado que estou no modo Peso Direto
    E o peso inicial é de 2,5 kg
    Quando aciono o incremento de 0,5 kg
    Então o peso passa para 3,0 kg
    E a estimativa de refeições perdidas passa de 6 para 8

  Cenário: Zerar o peso informado
    Dado que estou no modo Peso Direto
    E o peso informado é de 2,5 kg
    Quando seleciono a opção Zerar
    Então o peso passa para 0 kg
    E a estimativa de refeições perdidas passa para zero

  Cenário: Informar peso com valor decimal pelo teclado numérico
    Dado que estou no modo Peso Direto
    Quando informo o valor de 1,2 kg pelo teclado numérico
    Então o sistema apresenta o peso de 1,2 kg
    E apresenta uma estimativa de 3 refeições perdidas

  Cenário: Registrar desperdício no modo Peso Direto
    Dado que estou no modo Peso Direto
    E informo o peso de 1,2 kg
    Quando seleciono Registrar
    Então o sistema confirma o registro de 1,2 kg de desperdício
    E apresenta uma estimativa de 3 refeições perdidas
    E reinicializa os campos de peso para zero

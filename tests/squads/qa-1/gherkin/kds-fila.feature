
# language: pt

Funcionalidade: Consulta da Fila KDS
  Como operador autenticado no KDS
  Quero consultar os tickets de produção da minha unidade
  Para acompanhar as preparações destinadas às praças da cozinha

  Contexto:
    Dado que estou autenticado no KDS
    E acesso a opção Fila KDS

  Cenário: Exibir as praças disponíveis para consulta
    Então o sistema apresenta as opções:
      | Praça               |
      | Todas               |
      | Cozinha Quente      |
      | Garde-Manger / Fria |
      | Copa & Sobremesas   |

  Cenário: Exibir os turnos disponíveis para o perfil Atendente
    Dado que estou autenticado com o perfil Atendente
    Então o sistema apresenta os turnos:
      | Turno    |
      | Desjejum |
      | Almoço   |

  Cenário: Exibir os turnos disponíveis para o perfil Cozinheiro
    Dado que estou autenticado com o perfil Cozinheiro
    Então o sistema apresenta os turnos:
      | Turno       |
      | Almoço      |
      | Coffee Break|
      | Jantar      |
      | Ceia        |

  Cenário: Consultar a fila em um turno sem tickets programados
    Dado que estou autenticado com o perfil Atendente
    E seleciono o turno Desjejum
    Quando consulto a Fila KDS
    Então o sistema apresenta os indicadores:
      | Indicador | Quantidade |
      | Fila      | 0          |
      | Fogo      | 0          |
      | Prontos   | 0          |
    E apresenta a mensagem:
      "Nenhum ticket programado nesta praça ou turno. Selecione outro turno acima ou peça à nutricionista para escalar as fichas técnicas desta unidade no Planejador de Cardápio."

  Cenário: Consultar outro turno sem tickets programados
    Dado que estou autenticado com o perfil Atendente
    E o turno Desjejum não apresenta tickets
    Quando seleciono o turno Almoço
    Então a Fila KDS permanece sem tickets programados
    E apresenta os indicadores zerados

  Cenário: Não apresentar informações financeiras na Fila KDS
    Dado que estou autenticado no KDS
    Quando consulto a Fila KDS
    Então o sistema não apresenta preços de venda
    E não apresenta custos dos ingredientes
    E não apresenta valores de CMV

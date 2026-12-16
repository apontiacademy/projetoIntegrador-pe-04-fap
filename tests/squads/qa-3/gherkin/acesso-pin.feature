# language: pt
Funcionalidade: Acesso por PIN e sigilo financeiro no Painel da cozinha
  Os perfis operacionais devem ver os dados de trabalho, sem preços,
  e o painel deve identificar corretamente quem entrou.

  Contexto:
    Dado que o ambiente de laboratório contém os usuários de demonstração
    E que a Matriz RBAC está na configuração padrão

  Cenário: A1 - Conferir o sigilo financeiro do cozinheiro na Matriz RBAC
    Dado que Helena está em Configurações & Equipe
    Quando abre a Matriz RBAC e seleciona o perfil de cozinheiro
    Então a opção "Sigilo Financeiro (Ver R$)" está desmarcada


  Esquema do Cenário: A2 - Identificar o operador e a unidade após a troca de PIN
    Dado que o Painel da cozinha está aberto com <operador_anterior>
    Quando <operador> usa Trocar PIN e informa o próprio PIN
    Então o painel exibe o operador "<nome>"
    E exibe a unidade "<unidade>"

    Exemplos:
      | operador_anterior | operador | nome               | unidade |
      | outro usuário     | Antônio  | Chef Antônio Silva | IND-01  |
      | Antônio           | Larissa  | Larissa Gomes      | ESC-03  |

  Esquema do Cenário: A3 - Consultar a fila sem visualizar preços
    Dado que <operador> entrou no Painel da cozinha com o próprio PIN
    Quando abre a aba "Fila KDS"
    Então vê os dados de produção disponíveis para a sua unidade
    Mas não vê preços, custos ou outros valores em reais

    Exemplos:
      | operador |
      | Antônio  |
      | Larissa  |

  Esquema do Cenário: A4 - Consultar a ficha de preparo sem visualizar preços
    Dado que <operador> está na aba "Fila KDS" com um prato disponível
    Quando abre a ficha de preparo em "Ver POP"
    Então vê as informações necessárias ao preparo
    Mas não vê preços, custos ou outros valores em reais

    Exemplos:
      | operador |
      | Antônio  |
      | Larissa  |

  Esquema do Cenário: A5 - Usar a balança sem visualizar preços
    Dado que <operador> entrou no Painel da cozinha com o próprio PIN
    Quando abre a aba "Balança Desperdício"
    E seleciona um item e informa um peso maior que zero, sem salvar o registro
    Então vê os dados necessários à pesagem
    Mas não vê o impacto estimado nem outros valores em reais

    Exemplos:
      | operador |
      | Antônio  |
      | Larissa  |

  Esquema do Cenário: A6 - Consultar a despensa sem visualizar preços
    Dado que <operador> entrou no Painel da cozinha com o próprio PIN
    Quando abre a aba "Despensa Rápida", sem registrar retiradas
    Então vê os itens da despensa e os dados de trabalho
    Mas não vê preços, custos ou outros valores em reais

    Exemplos:
      | operador |
      | Antônio  |
      | Larissa  |

  @extra
  Cenário: A7 - Recusar um PIN não cadastrado
    Dado que o Painel da cozinha está aberto com Antônio
    Quando usa Trocar PIN e informa um PIN não cadastrado
    Então vê a mensagem "PIN operacional não reconhecido. Verifique com o gerente da unidade."
    E o painel continua identificando "Chef Antônio Silva" na unidade "IND-01"

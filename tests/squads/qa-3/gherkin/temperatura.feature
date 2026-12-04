# language: pt
Funcionalidade: Validação de temperatura dos equipamentos da cozinha
  O sistema deve classificar corretamente os equipamentos como cadeia quente ou fria,
  verificar se as temperaturas estão dentro dos limites permitidos e orientar a ação
  necessária quando uma medição estiver fora da conformidade.

  Contexto:
    Dado que a função de validação de temperatura está disponível

  Esquema do Cenário: T1 - Validar os limites de temperatura da cadeia quente
    Dado que o equipamento é "<equipamento>"
    Quando a temperatura registrada é <temperatura> °C
    Então o sistema identifica o equipamento como "quente"
    E informa que a medição está <situacao>

    Exemplos:
      | equipamento                       | temperatura | situacao      |
      | Balcão Térmico / Banho-Maria      | 59.9         | não conforme  |
      | Balcão Térmico / Banho-Maria      | 60           | conforme      |
      | Balcão Térmico / Banho-Maria      | 60.1         | conforme      |
      | Caldeirão / Cocção Central        | 59.9         | não conforme  |
      | Caldeirão / Cocção Central        | 60           | conforme      |
      | Caldeirão / Cocção Central        | 60.1         | conforme      |
      | Expedição Hot Box Transportada    | 64.9         | não conforme  |
      | Expedição Hot Box Transportada    | 65           | conforme      |
      | Expedição Hot Box Transportada    | 65.1         | conforme      |

  Esquema do Cenário: T2 - Validar os limites de temperatura da cadeia fria
    Dado que o equipamento é "<equipamento>"
    Quando a temperatura registrada é <temperatura> °C
    Então o sistema identifica o equipamento como "frio"
    E informa que a medição está <situacao>

    Exemplos:
      | equipamento                              | temperatura | situacao      |
      | Câmara Fria 01 (Proteínas)               | 3.9          | conforme      |
      | Câmara Fria 01 (Proteínas)               | 4            | conforme      |
      | Câmara Fria 01 (Proteínas)               | 4.1          | não conforme  |
      | Câmara Fria 02 (Hortifrúti & Lácteos)    | 4.9          | conforme      |
      | Câmara Fria 02 (Hortifrúti & Lácteos)    | 5            | conforme      |
      | Câmara Fria 02 (Hortifrúti & Lácteos)    | 5.1          | não conforme  |
      | Balcão Refrigerado Saladas               | 4.9          | conforme      |
      | Balcão Refrigerado Saladas               | 5            | conforme      |
      | Balcão Refrigerado Saladas               | 5.1          | não conforme  |

  Esquema do Cenário: T3 - Classificar equipamentos que não estão na lista principal
    Dado que existe um equipamento chamado "<equipamento>"
    Quando a temperatura registrada é <temperatura> °C
    Então o sistema identifica o equipamento como "<tipo>"
    E informa que a medição está <situacao>

    Exemplos:
      | equipamento          | tipo   | temperatura | situacao      |
      | Geladeira de apoio   | frio   | 5           | conforme      |
      | Geladeira de apoio   | frio   | 5.1         | não conforme  |
      | Geladeira de carnes  | frio   | 4           | conforme      |
      | Geladeira de carnes  | frio   | 4.1         | não conforme  |
      | Estufa de apoio      | quente | 59.9        | não conforme  |
      | Estufa de apoio      | quente | 60          | conforme      |

  Cenário: T4 - Respeitar o tipo informado para um equipamento genérico
    Dado que existe um equipamento chamado "Equipamento auxiliar"
    E que o tipo informado para ele é "frio"
    Quando a temperatura registrada é 3 °C
    Então o sistema identifica o equipamento como "frio"
    E informa que a medição está conforme

  Cenário: T5 - Orientar a ação quando a cadeia quente está abaixo do limite
    Dado que o equipamento é "Balcão Térmico / Banho-Maria"
    Quando a temperatura registrada é 59.9 °C
    Então o resultado informa que a medição não está conforme
    E orienta "Reaquecer ou descartar"

  Cenário: T6 - Orientar a ação quando a cadeia fria está acima do limite
    Dado que o equipamento é "Câmara Fria 01 (Proteínas)"
    Quando a temperatura registrada é 4.1 °C
    Então o resultado informa que a medição não está conforme
    E orienta "Acionar manutenção"

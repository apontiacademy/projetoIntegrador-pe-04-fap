
# language: pt

Funcionalidade: Monitoramento de Temperatura RDC no KDS
  Como operador autenticado no KDS
  Quero monitorar e registrar as temperaturas dos equipamentos
  Para acompanhar a conformidade sanitária da unidade

  Contexto:
    Dado que estou autenticado no KDS
    E acesso a funcionalidade Temperatura RDC

  Cenário: Exibir os equipamentos disponíveis para aferição
    Então o sistema apresenta os seguintes equipamentos:
      | Equipamento                         |
      | Balcão Térmico / Banho-Maria        |
      | Caldeirão / Cocção Central          |
      | Expedição Hot Box                   |
      | Câmara Fria 01 Proteínas            |
      | Câmara Fria 02 Hortifrúti e Lácteos |
      | Balcão Refrigerado Saladas          |

  Esquema do Cenário: Ajustar temperatura pelos controles disponíveis
    Dado que o equipamento Balcão Térmico apresenta 68,0 °C
    Quando aciono o botão "<Botão>"
    Então a leitura passa para <Resultado> °C

    Exemplos:
      | Botão  | Resultado |
      | -1,0°  | 67,0      |
      | -      | 67,5      |
      | +      | 68,5      |
      | +1,0°  | 68,5      |

  Cenário: Identificar temperatura abaixo do limite sanitário
    Dado que o Balcão Térmico apresenta 60,0 °C
    Quando reduzo a temperatura para 59,5 °C
    Então o sistema identifica um desvio crítico
    E apresenta a orientação:
      "Abaixo de 60 °C (zona de risco bacteriano). Reaquecer ou descartar após 2h."

  Cenário: Restabelecer conformidade após correção da temperatura
    Dado que o Balcão Térmico apresenta um desvio crítico de 59,5 °C
    Quando aumento a leitura para 60,0 °C
    Então o sistema apresenta o status de temperatura conforme

  Cenário: Identificar temperatura acima do limite para alimentos refrigerados
    Dado que o Balcão Refrigerado Saladas apresenta 5,0 °C
    Quando aumento a leitura para 5,5 °C
    Então o sistema identifica um desvio crítico
    E apresenta a orientação:
      "Acima do limite sanitário de 5 °C para cadeia fria. Acionar manutenção / controle imediato."

  Cenário: Registrar temperatura conforme
    Dado que o Balcão Térmico apresenta 60,0 °C
    E o turno selecionado é Desjejum
    Quando seleciono Gravar Registro Sanitário
    Então o sistema confirma a gravação da aferição
    E informa que a temperatura está conforme RDC 216
    E adiciona o registro ao histórico

  Cenário: Registrar temperatura com desvio crítico
    Dado que o Balcão Refrigerado Saladas apresenta 5,5 °C
    E o turno selecionado é Almoço
    Quando seleciono Gravar Registro Sanitário
    Então o sistema permite salvar a aferição
    E identifica o registro como desvio crítico
    E adiciona o registro ao histórico

  Cenário: Manter leitura ao alterar o turno
    Dado que o Balcão Térmico apresenta 60,0 °C
    Quando altero o turno de Desjejum para Almoço
    Então a leitura permanece em 60,0 °C

  Cenário: Reinicializar leitura ao alternar equipamento
    Dado que alterei a leitura do Balcão Térmico para 60,0 °C
    Quando seleciono outro equipamento
    E retorno ao Balcão Térmico
    Então a leitura volta para 68,0 °C

  Cenário: Consultar histórico de aferições por unidade
    Dado que estou autenticado em uma unidade
    Quando consulto o histórico de Temperatura RDC
    Então o sistema apresenta os registros associados à unidade autenticada
    E não apresenta os registros da outra unidade

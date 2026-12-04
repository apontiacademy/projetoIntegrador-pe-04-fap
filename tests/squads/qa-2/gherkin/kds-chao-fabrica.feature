# language: pt

Funcionalidade: KDS do chão de fábrica

  Contexto:
    Dado que entrei no Terminal KDS com o PIN do cozinheiro
    E o tema escuro está ativado

  @CT424
  Esquema do Cenário: Filtrar a linha de produção por praça
    Dado que o cardápio do dia tem pratos quentes, saladas e sobremesas
    Quando seleciono a praça "<praca>"
    Então devo ver apenas os pratos da praça "<praca>"

    Exemplos:
      | praca       |
      | quente      |
      | fria        |
      | confeitaria |

  @CT425
  Esquema do Cenário: Auditar a temperatura dos equipamentos (RDC 216)
    Dado que estou na estação de auditoria de temperatura
    Quando registro <temperatura> °C no equipamento "<equipamento>"
    Então a leitura deve ser marcada como "<resultado>"

    Exemplos:
      | equipamento                           | temperatura | resultado    |
      | Balcão Térmico / Banho-Maria          | 59.9        | não conforme |
      | Balcão Térmico / Banho-Maria          | 60          | conforme     |
      | Expedição Hot Box Transportada        | 65          | conforme     |
      | Câmara Fria 01 (Proteínas)            | 4.1         | não conforme |
      | Câmara Fria 02 (Hortifrúti & Lácteos) | 5           | conforme     |

  @CT426
  Cenário: Temperatura fora da faixa mostra a orientação de correção
    Dado que estou na estação de auditoria de temperatura
    Quando registro 55 °C no equipamento "Balcão Térmico / Banho-Maria"
    Então devo ver o alerta "Abaixo de 60 °C (zona de risco bacteriano). Reaquecer ou descartar após 2h."

  @CT427
  Esquema do Cenário: Pesar o desperdício por cuba GN
    Dado que estou na balança de desperdício no Modo Cubas
    Quando informo <cubas> cubas GN de <peso_cuba> kg
    Então o peso total registrado deve ser <total> kg

    Exemplos:
      | cubas | peso_cuba | total |
      | 3     | 4.5       | 13.5  |
      | 0     | 4.5       | 0     |

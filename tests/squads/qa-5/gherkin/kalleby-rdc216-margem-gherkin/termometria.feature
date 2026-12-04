# language: pt
# Fontes: ANVISA RDC 216, kioskUtils.ts (isTemperatureCompliant), ThermalAuditStation.tsx

@rdc216 @termometria @kds
Funcionalidade: Validação de temperatura conforme RDC 216 no KDS
  Como operador do KDS ou responsável sanitário
  Quero validar a conformidade de temperaturas de equipamentos quentes e frios
  Para identificar desvios térmicos e manter o registro por turno

  Contexto:
    Dado que estou na aba "Temperatura RDC" do KDS
    E o turno está selecionado

  @smoke @limite
  Esquema do Cenário: Validar limites de temperatura por equipamento
    Dado que seleciono o equipamento "<equipamento>"
    Quando informo a temperatura de <temperatura> graus Celsius no turno "<turno>"
    Então o resultado da validação deve ser "<status>"
    E a tela deve exibir o indicador "<indicador_visual>"

    Exemplos:
      | equipamento                    | temperatura | turno  | status         | indicador_visual               |
      | Balcão Térmico / Banho-Maria   | 68,0        | Almoço | CONFORME       | CONFORME RDC 216               |
      | Balcão Térmico / Banho-Maria   | 60,0        | Almoço | CONFORME       | CONFORME RDC 216               |
      | Balcão Térmico / Banho-Maria   | 59,9        | Almoço | DESVIO_CRITICO | DESVIO CRÍTICO — FORA DA FAIXA |
      | Expedição Hot Box Transportada | 65,0        | Jantar | CONFORME       | CONFORME RDC 216               |
      | Expedição Hot Box Transportada | 64,9        | Jantar | DESVIO_CRITICO | DESVIO CRÍTICO — FORA DA FAIXA |
      | Câmara Fria 01 (Proteínas)     | 4,0         | Almoço | CONFORME       | CONFORME RDC 216               |
      | Câmara Fria 01 (Proteínas)     | 4,1         | Almoço | DESVIO_CRITICO | DESVIO CRÍTICO — FORA DA FAIXA |
      | Câmara Fria 02 (Hortifrúti & Lácteos) | 5,0  | Almoço | CONFORME       | CONFORME RDC 216               |
      | Câmara Fria 02 (Hortifrúti & Lácteos) | 5,1  | Almoço | DESVIO_CRITICO | DESVIO CRÍTICO — FORA DA FAIXA |

  @smoke
  Cenário: Gravar aferição válida no histórico térmico
    Dado que seleciono o equipamento "Câmara Fria 02 (Hortifrúti & Lácteos)" com temperatura 4,0 graus Celsius no turno "Almoço"
    Quando confirmo a gravação do registro sanitário
    Então o lançamento deve aparecer no "HISTÓRICO DE PLANILHA TÉRMICA" com "4,0 °C", turno "Almoço" e "CONFORME RDC 216"
# language: pt
Funcionalidade: Estoque e Lotes PVPS
  Como estoquista ou gestor de UAN
  Quero controlar a saída de lotes pelo PVPS, alertas de vencimento e status do estoque
  Para garantir conformidade sanitária (ANVISA) e continuidade operacional na cozinha

  Contexto:
    Dado que estou na tela "Estoque & Lotes PVPS" da unidade ativa
    E os lotes e saldos de insumos estão carregados conforme a regra PVPS

  @CT200
  Cenário: Consumir primeiro o lote que vence mais cedo
    Dado que existe um insumo com lotes de validades distintas
    Quando realizo uma saída de estoque menor que o saldo do lote mais próximo do vencimento
    Então o sistema deve consumir prioritariamente o lote com menor data de validade
    E manter os demais lotes intactos

  @CT201
  Cenário: Consumo que passa por vários lotes na ordem PVPS
    Dado que o lote de vencimento mais próximo não possui saldo suficiente para toda a saída
    Quando registro uma saída que exige complementar o saldo no próximo lote por ordem de validade
    Então o sistema deve esgotar o primeiro lote elegível e consumir o restante do próximo lote
    E registrar o total consumido somando os lotes utilizados

  @CT202
  Cenário: Saída com estoque insuficiente registra falta de saldo
    Dado que a quantidade solicitada para saída é maior que o saldo total disponível nos lotes
    Quando executo a baixa de estoque pelo PVPS
    Então o sistema deve consumir o máximo disponível nos lotes válidos
    E indicar a quantidade faltante (shortage) restante

  @CT203
  Cenário: Ignorar lote zerado durante o consumo PVPS
    Dado que o lote de menor validade está com quantidade zero
    Quando realizo uma saída de estoque
    Então o sistema deve pular o lote zerado e consumir do próximo lote disponível com saldo

  @CT204
  Esquema do Cenário: Alerta de vencimento próximo conforme janela de dias (até 7 dias)
    Quando avalio o alerta de vencimento para <dias_restantes> dias restantes
    Então o indicador de vencimento próximo deve ser <alerta_ativo>

    Exemplos:
      | dias_restantes | alerta_ativo |
      | -1             | falso        |
      | 0              | verdadeiro   |
      | 3              | verdadeiro   |
      | 7              | verdadeiro   |
      | 8              | falso        |

  @CT205
  Esquema do Cenário: Determinar status do estoque por prioridade de risco
    Dado que um insumo possui vencido=<vencido>, estoque_baixo=<baixo> e vencendo=<vencendo>
    Quando o status operacional do estoque é calculado
    Então o status exibido deve ser "<status_esperado>"

    Exemplos:
      | vencido    | baixo      | vencendo   | status_esperado |
      | verdadeiro | verdadeiro | verdadeiro | vencido         |
      | falso      | verdadeiro | verdadeiro | baixo           |
      | falso      | falso      | verdadeiro | vencendo        |
      | falso      | falso      | falso      | normal          |

  @CT206
  Cenário: Bloquear ou alertar visualmente lotes vencidos na tela de estoque
    Dado que existe um insumo com lote vencido na listagem
    Quando visualizo a coluna de status e o card de vencimento PVPS
    Então o sistema deve destacar o lote como vencido e atualizar o contador de vencidos
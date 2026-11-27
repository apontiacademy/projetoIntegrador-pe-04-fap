# language: pt

@estoque @pvps
Funcionalidade: Controle de estoque por lotes, PVPS e vencimentos
  Como estoquista da UAN
  Quero que cada saída consuma primeiro o lote que vence antes
  Para evitar desperdício e o uso de insumos vencidos (ANVISA RDC 216).

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E estou logado com um perfil com permissão para movimentar estoque

  # ===================================================================
  # ENTRADAS DE LOTE (NF-e)
  # ===================================================================

  @entrada
  Cenário: Registrar a entrada de um lote por nota fiscal
    Dado que o insumo "Peito de Frango Resfriado" tem saldo de 420 kg em 2 lotes
    E o custo médio ponderado do insumo é R$ 19,80/kg
    Quando eu registro uma "Nova Entrada de Lote (NF-e)" com os dados:
      | Número do Lote | Quantidade | Custo Unit. (R$) | Validade   | Nº Nota Fiscal |
      | L-TESTE-01     | 100        | 21,00            | 2026-12-20 | NF-000123      |
    Então o saldo do insumo deve passar para 520 kg
    E o insumo deve passar a ter 3 lotes
    E o custo médio ponderado deve passar para R$ 20,03/kg
    E o Kardex deve registrar uma "entrada" de 100 kg do lote "L-TESTE-01"
    E o motivo da movimentação deve ser "Entrada de Compra / NF-e (NF-000123)"

  @entrada
  Cenário: Formulário de entrada vem com lote e nota fiscal pré-preenchidos
    Quando eu abro o formulário "Nova Entrada de Lote (NF-e)" de um insumo
    Então o campo "Número do Lote" deve vir preenchido com "L-" seguido de 5 dígitos
    E o campo "Nº Nota Fiscal" deve vir preenchido com "NF-" seguido de 5 dígitos
    E o campo "Quantidade" deve vir preenchido com 50

  @entrada @validacao
  Cenário: Impedir a entrada de lote com quantidade zero
    Quando eu tento registrar uma "Nova Entrada de Lote (NF-e)" com quantidade 0
    Então a entrada não deve ser registrada
    E o saldo do insumo não deve ser alterado

  @entrada @duvida @D3
  Cenário: Entrada de lote com validade já vencida
    Dado que a data de hoje é "2026-11-27"
    Quando eu abro o formulário "Nova Entrada de Lote (NF-e)" de um insumo
    Então o campo "Validade" vem preenchido com "2026-11-20"
    E o sistema permite registrar o lote com essa validade
    # DÚVIDA D3: a validade padrão do formulário é fixa (2026-11-20) e já está
    # vencida, e o campo não tem data mínima. O sistema deveria bloquear ou
    # alertar a entrada de um lote vencido? Confirmar com a QA Leader.

  # ===================================================================
  # SAÍDAS COM BAIXA PVPS AUTOMÁTICA
  # ===================================================================

  @saida @CT01
  Cenário: Saída menor que o saldo do lote que vence primeiro
    Dado que o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 10         | 2026-12-20 |
      | L2   | 5          | 2026-12-05 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 3 unidades
    Então o lote "L2" deve ficar com 2 unidades
    E o lote "L1" deve continuar com 10 unidades

  @saida @CT02
  Cenário: Saída que esgota o lote que vence primeiro e continua no próximo
    Dado que o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 10         | 2026-12-20 |
      | L2   | 5          | 2026-12-05 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 8 unidades
    Então o lote "L2" deve ficar com 0 unidades e situação "esgotado"
    E o lote "L1" deve ficar com 7 unidades
    E a baixa deve consumir 5 unidades do lote "L2" e 3 unidades do lote "L1"

  @saida @CT03
  Cenário: Saída igual ao saldo total zera todos os lotes
    Dado que o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 10         | 2026-12-20 |
      | L2   | 5          | 2026-12-05 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 15 unidades
    Então os lotes "L2" e "L1" devem ficar com 0 unidades e situação "esgotado"
    E não deve haver quantidade faltante

  @saida @kardex
  Cenário: Saída de arroz atravessando dois lotes registra os lotes no Kardex
    Dado que o insumo "Arroz Parboilizado Tipo 1" possui os lotes:
      | lote    | marca            | quantidade | validade   |
      | L-77150 | Tio João Premium | 500        | 2027-03-20 |
      | L-77120 | Camil Alimentos  | 750        | 2027-02-15 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 800 kg
    Então o lote "L-77120" deve ficar com 0 kg e situação "esgotado"
    E o lote "L-77150" deve ficar com 450 kg
    E o saldo do insumo deve passar de 1250 kg para 450 kg
    E o Kardex deve registrar uma "saida" de 800 kg com os lotes "L-77120, L-77150"
    E as marcas registradas devem ser "Camil Alimentos, Tio João Premium"
    E o documento da movimentação deve ser "REQ-COZINHA"

  @saida @lote-zerado
  Cenário: Lote sem saldo é ignorado na baixa
    Dado que o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 0          | 2026-12-01 |
      | L2   | 10         | 2026-12-10 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 4 unidades
    Então o lote "L2" deve ficar com 6 unidades
    E o lote "L1" não deve aparecer entre os lotes consumidos

  @saida @validacao
  Cenário: Impedir saída com quantidade zero
    Quando eu tento registrar uma "Saída / Baixa PVPS Automática" de 0 unidades
    Então a movimentação não deve ser registrada no Kardex
    E nenhum lote deve ser alterado

  @saida @estoque-insuficiente @duvida @D4
  Cenário: Saída maior que o saldo total
    Dado que o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 10         | 2026-12-20 |
      | L2   | 5          | 2026-12-05 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 16 unidades
    Então os lotes "L2" e "L1" devem ficar com 0 unidades e situação "esgotado"
    E a regra de baixa deve apontar falta de 1 unidade
    E o saldo do insumo deve ficar em 0
    # DÚVIDA D4: o Kardex registra a saída de 16 unidades, embora só existissem
    # 15, e a falta de 1 unidade não é exibida ao usuário. A saída deveria ser
    # bloqueada ou alertada? Confirmar com a QA Leader.

  @saida @empate @duvida @D2
  Cenário: Lotes com a mesma validade
    Dado que o insumo possui os lotes, nesta ordem de cadastro:
      | lote | quantidade | recebimento | validade   |
      | L1   | 5          | 2026-11-10  | 2026-12-10 |
      | L2   | 5          | 2026-11-01  | 2026-12-10 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 3 unidades
    Então o lote "L1" deve ser consumido primeiro
    # DÚVIDA D2: no empate de validade o sistema mantém a ordem de cadastro e
    # não considera a data de recebimento. Deveria sair primeiro o lote recebido
    # antes (L2)? Confirmar com a QA Leader.

  @saida @vencido @duvida @D1
  Cenário: Saída de insumo cujo lote mais antigo já está vencido
    Dado que a data de hoje é "2026-11-27"
    E o insumo "Peito de Frango Resfriado" possui os lotes:
      | lote    | marca            | quantidade | validade   |
      | L-89412 | Aurora Alimentos | 300        | 2026-10-18 |
      | L-89410 | Natto Alimentos  | 120        | 2026-10-12 |
    Quando eu registro uma "Saída / Baixa PVPS Automática" de 150 kg
    Então o lote vencido "L-89410" é consumido primeiro e fica com 0 kg
    E o lote "L-89412" fica com 270 kg
    # DÚVIDA D1: a baixa PVPS consome lotes vencidos normalmente. A própria regra
    # de situação do estoque descreve "vencido" como "bloqueio de uso imediato"
    # (RDC 216). O lote vencido deveria ser bloqueado na saída? Confirmar com a
    # QA Leader.

  # ===================================================================
  # ENTRADA AVULSA E BALANÇO FÍSICO
  # ===================================================================

  @balanco @suspeita-bug @D5
  Cenário: Balanço físico define o novo saldo de um insumo com lotes
    Dado que o insumo "Peito de Frango Resfriado" tem saldo de 420 kg em 2 lotes
    Quando eu registro um "Balanço Físico (Definir Saldo)" de 400 kg
    Então o Kardex deve registrar um "ajuste" com saldo novo de 400 kg
    E o saldo exibido do insumo deve ser 400 kg
    # SUSPEITA D5: o balanço e a "Entrada / Reposição Avulsa" não alteram os
    # lotes, e o saldo exibido é recalculado pela soma dos lotes. Pela leitura
    # do código, o saldo exibido pode continuar em 420 kg. Validar no Lab.

  # ===================================================================
  # VENCIMENTO
  # ===================================================================

  @vencimento @valor-limite
  Esquema do Cenário: Classificar a validade do lote ativo mais próximo
    Dado que a data de hoje é "2026-11-27"
    E o lote ativo mais próximo do vencimento de um alimento vence em "<validade>"
    Quando o sistema calcular a situação de validade
    Então o alerta de vencimento próximo deve ser "<vencendo>"
    E a indicação de vencido deve ser "<vencido>"

    Exemplos:
      | validade   | dias | vencendo | vencido |
      | 2026-11-26 | -1   | não      | sim     |
      | 2026-11-27 | 0    | sim      | não     |
      | 2026-12-04 | 7    | sim      | não     |
      | 2026-12-05 | 8    | não      | não     |

  @vencimento
  Cenário: Lote esgotado não conta para a validade do insumo
    Dado que a data de hoje é "2026-11-27"
    E o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 0          | 2026-11-01 |
      | L2   | 20         | 2027-01-30 |
    Quando o sistema calcular a situação do insumo
    Então a validade considerada deve ser "2027-01-30"
    E a situação do insumo não deve ser "vencido"

  @vencimento
  Cenário: Item não perecível não gera alerta de validade
    Dado que a data de hoje é "2026-11-27"
    E um item do tipo "descartável" tem validade "2026-11-01"
    Quando o sistema calcular a situação do item
    Então o item não deve ser indicado como vencido nem vencendo

  # ===================================================================
  # SITUAÇÃO DO INSUMO (STATUS)
  # ===================================================================

  @status @tabela-decisao
  Esquema do Cenário: Prioridade da situação do insumo
    Dado que a indicação de vencido do insumo é "<vencido>"
    E a indicação de abaixo do estoque mínimo é "<baixo>"
    E a indicação de vencendo é "<vencendo>"
    Quando o sistema determinar a situação do insumo
    Então a situação exibida deve ser "<situacao>"

    Exemplos:
      | vencido | baixo | vencendo | situacao |
      | não     | não   | não      | normal   |
      | não     | não   | sim      | vencendo |
      | não     | sim   | não      | baixo    |
      | não     | sim   | sim      | baixo    |
      | sim     | não   | não      | vencido  |
      | sim     | sim   | não      | vencido  |

  @status @estoque-minimo @valor-limite
  Esquema do Cenário: Saída de arroz e o limite do estoque mínimo
    Dado que o insumo "Arroz Parboilizado Tipo 1" tem saldo de 1250 kg
    E o estoque mínimo do insumo é 400 kg
    E nenhum lote do insumo está vencido ou vencendo
    Quando eu registro uma "Saída / Baixa PVPS Automática" de <saida> kg
    Então o saldo do insumo deve ser <saldo> kg
    E a situação exibida deve ser "<situacao>"

    Exemplos:
      | saida | saldo | situacao |
      | 849   | 401   | normal   |
      | 850   | 400   | baixo    |
      | 851   | 399   | baixo    |

  @status
  Cenário: Insumo com saldo acima do mínimo, mas com lote vencido
    Dado que a data de hoje é "2026-11-27"
    E o insumo "Peito de Frango Resfriado" tem saldo de 420 kg e estoque mínimo de 150 kg
    E o lote ativo mais próximo do vencimento venceu em "2026-10-12"
    Quando o sistema determinar a situação do insumo
    Então a situação exibida deve ser "vencido"

  # ===================================================================
  # PERMISSÕES (RBAC)
  # ===================================================================

  @rbac
  Cenário: Perfil sem acesso financeiro não vê o patrimônio em estoque
    Dado que estou logado com um perfil sem acesso a dados financeiros
    Quando eu acesso a tela "Estoques e PVPS"
    Então o card "Patrimônio em Estoque" não deve ser exibido
    E o card "Registros Kardex" deve ser exibido no lugar

  @rbac @duvida @D6
  Cenário: Perfil sem acesso financeiro não vê o custo na entrada de lote
    Dado que estou logado com um perfil sem acesso a dados financeiros
    Quando eu abro o formulário "Nova Entrada de Lote (NF-e)" de um insumo
    Então o campo "Custo Unit. (R$)" não deve ser exibido
    # DÚVIDA D6: sem o campo visível, o lote é registrado com o custo médio atual
    # do insumo, e não com o custo real da nota fiscal. Isso é esperado?
    # Confirmar com a QA Leader.

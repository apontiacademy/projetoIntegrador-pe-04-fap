# language: pt

@estoque @pvps @saida
Funcionalidade: Saída de estoque com baixa PVPS automática
  Como estoquista da UAN
  Quero que cada saída consuma primeiro o lote que vence antes
  Para evitar desperdício e o uso de insumos vencidos (ANVISA RDC 216).

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E estou logado com um perfil com permissão para movimentar estoque

  Regra: A baixa consome primeiro o lote que vence primeiro

    @CT01
    Cenário: Saída menor que o saldo do lote que vence primeiro
      Dado que o insumo possui os lotes:
        | lote | quantidade | validade   |
        | L1   | 10         | 2026-12-20 |
        | L2   | 5          | 2026-12-05 |
      Quando eu registro uma "Saída / Baixa PVPS Automática" de 3 unidades
      Então o lote "L2" deve ficar com 2 unidades
      E o lote "L1" deve continuar com 10 unidades

    @CT02
    Cenário: Saída que esgota o lote que vence primeiro e continua no próximo
      Dado que o insumo possui os lotes:
        | lote | quantidade | validade   |
        | L1   | 10         | 2026-12-20 |
        | L2   | 5          | 2026-12-05 |
      Quando eu registro uma "Saída / Baixa PVPS Automática" de 8 unidades
      Então o lote "L2" deve ficar com 0 unidades e situação "esgotado"
      E o lote "L1" deve ficar com 7 unidades
      E a baixa deve consumir 5 unidades do lote "L2" e 3 unidades do lote "L1"

    @kardex @CT40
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

    @lote-zerado @CT06
    Cenário: Lote sem saldo é ignorado na baixa
      Dado que o insumo possui os lotes:
        | lote | quantidade | validade   |
        | L1   | 0          | 2026-12-01 |
        | L2   | 10         | 2026-12-10 |
      Quando eu registro uma "Saída / Baixa PVPS Automática" de 4 unidades
      Então o lote "L2" deve ficar com 6 unidades
      E o lote "L1" não deve aparecer entre os lotes consumidos

    @empate @duvida @D2 @CT10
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

    @vencido @duvida @D1 @CT11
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

  Regra: A baixa não consome mais do que o saldo dos lotes

    @CT03
    Cenário: Saída igual ao saldo total zera todos os lotes
      Dado que o insumo possui os lotes:
        | lote | quantidade | validade   |
        | L1   | 10         | 2026-12-20 |
        | L2   | 5          | 2026-12-05 |
      Quando eu registro uma "Saída / Baixa PVPS Automática" de 15 unidades
      Então os lotes "L2" e "L1" devem ficar com 0 unidades e situação "esgotado"
      E não deve haver quantidade faltante

    @estoque-insuficiente @duvida @D4 @CT04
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

  Regra: A saída só é registrada com quantidade maior que zero

    @validacao @CT07
    Cenário: Impedir saída com quantidade zero
      Quando eu tento registrar uma "Saída / Baixa PVPS Automática" de 0 unidades
      Então a movimentação não deve ser registrada no Kardex
      E nenhum lote deve ser alterado

# language: pt

@estoque @vencimento
Funcionalidade: Alerta de vencimento dos lotes
  Como estoquista da UAN
  Quero ser avisado quando um lote estiver perto de vencer ou já vencido
  Para usar o insumo a tempo e não servir alimento vencido (ANVISA RDC 216).

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E a data de hoje é "2026-11-27"

  @valor-limite @CT14 @CT15 @CT18 @CT19 @CT36 @CT37
  Esquema do Cenário: Classificar a validade do lote ativo mais próximo
    Dado que o lote ativo mais próximo do vencimento de um alimento vence em "<validade>"
    Quando o sistema calcular a situação de validade
    Então o alerta de vencimento próximo deve ser "<vencendo>"
    E a indicação de vencido deve ser "<vencido>"

    Exemplos:
      | validade   | dias | vencendo | vencido |
      | 2026-11-26 | -1   | não      | sim     |
      | 2026-11-27 | 0    | sim      | não     |
      | 2026-12-04 | 7    | sim      | não     |
      | 2026-12-05 | 8    | não      | não     |

  Cenário: Lote esgotado não conta para a validade do insumo
    Dado que o insumo possui os lotes:
      | lote | quantidade | validade   |
      | L1   | 0          | 2026-11-01 |
      | L2   | 20         | 2027-01-30 |
    Quando o sistema calcular a situação do insumo
    Então a validade considerada deve ser "2027-01-30"
    E a situação do insumo não deve ser "vencido"

  Cenário: Item não perecível não gera alerta de validade
    Dado que um item do tipo "descartável" tem validade "2026-11-01"
    Quando o sistema calcular a situação do item
    Então o item não deve ser indicado como vencido nem vencendo

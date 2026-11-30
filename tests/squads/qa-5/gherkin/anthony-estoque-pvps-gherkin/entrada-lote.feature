# language: pt

@estoque @entrada
Funcionalidade: Entrada de lotes por nota fiscal (NF-e)
  Como estoquista da UAN
  Quero registrar cada lote recebido com quantidade, custo e validade
  Para manter o saldo, o custo médio e a ordem PVPS corretos.

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E estou logado com um perfil com permissão para movimentar estoque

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

  Cenário: Formulário de entrada vem com lote e nota fiscal pré-preenchidos
    Quando eu abro o formulário "Nova Entrada de Lote (NF-e)" de um insumo
    Então o campo "Número do Lote" deve vir preenchido com "L-" seguido de 5 dígitos
    E o campo "Nº Nota Fiscal" deve vir preenchido com "NF-" seguido de 5 dígitos
    E o campo "Quantidade" deve vir preenchido com 50

  @validacao
  Cenário: Impedir a entrada de lote com quantidade zero
    Quando eu tento registrar uma "Nova Entrada de Lote (NF-e)" com quantidade 0
    Então a entrada não deve ser registrada
    E o saldo do insumo não deve ser alterado

  @duvida @D3
  Cenário: Entrada de lote com validade já vencida
    Dado que a data de hoje é "2026-11-27"
    Quando eu abro o formulário "Nova Entrada de Lote (NF-e)" de um insumo
    Então o campo "Validade" vem preenchido com "2026-11-20"
    E o sistema permite registrar o lote com essa validade
    # DÚVIDA D3: a validade padrão do formulário é fixa (2026-11-20) e já está
    # vencida, e o campo não tem data mínima. O sistema deveria bloquear ou
    # alertar a entrada de um lote vencido? Confirmar com a QA Leader.

# language: pt

@estoque @status
Funcionalidade: Situação do insumo no estoque
  Como estoquista da UAN
  Quero ver a situação de cada insumo: normal, vencendo, baixo ou vencido
  Para tratar primeiro o que traz mais risco para a cozinha.

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E estou logado com um perfil com permissão para movimentar estoque

  @tabela-decisao @CT24 @CT25 @CT26 @CT27 @CT28 @CT30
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

  @estoque-minimo @valor-limite @CT33 @CT34 @CT35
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

  @CT28
  Cenário: Insumo com saldo acima do mínimo, mas com lote vencido
    Dado que a data de hoje é "2026-11-27"
    E o insumo "Peito de Frango Resfriado" tem saldo de 420 kg e estoque mínimo de 150 kg
    E o lote ativo mais próximo do vencimento venceu em "2026-10-12"
    Quando o sistema determinar a situação do insumo
    Então a situação exibida deve ser "vencido"

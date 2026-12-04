# language: pt

@estoque @movimentacao-manual
Funcionalidade: Movimentações manuais de estoque (entrada avulsa e balanço físico)
  Como estoquista da UAN
  Quero lançar reposições avulsas e corrigir o saldo pela contagem física
  Para que o sistema mostre o que existe de verdade no estoque.

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E estou logado com um perfil com permissão para movimentar estoque

  @entrada-avulsa @suspeita-bug @D5
  Cenário: Entrada avulsa em um insumo com lotes
    Dado que o insumo "Peito de Frango Resfriado" tem saldo de 420 kg em 2 lotes
    Quando eu registro uma "Entrada / Reposição Avulsa" de 30 kg
    Então o Kardex deve registrar uma "entrada" com saldo novo de 450 kg
    E o documento da movimentação deve ser "AJUSTE-INV"
    E o saldo exibido do insumo deve ser 450 kg
    # SUSPEITA D5: a entrada avulsa não cria lote, e o saldo exibido é
    # recalculado pela soma dos lotes. Pela leitura do código, o saldo exibido
    # pode continuar em 420 kg. Validar no Lab.

  @balanco @suspeita-bug @D5
  Cenário: Balanço físico define o novo saldo de um insumo com lotes
    Dado que o insumo "Peito de Frango Resfriado" tem saldo de 420 kg em 2 lotes
    Quando eu registro um "Balanço Físico (Definir Saldo)" de 400 kg
    Então o Kardex deve registrar um "ajuste" com saldo novo de 400 kg
    E o documento da movimentação deve ser "AJUSTE-INV"
    E o saldo exibido do insumo deve ser 400 kg
    # SUSPEITA D5: o balanço e a "Entrada / Reposição Avulsa" não alteram os
    # lotes, e o saldo exibido é recalculado pela soma dos lotes. Pela leitura
    # do código, o saldo exibido pode continuar em 420 kg. Validar no Lab.

  @balanco @duvida @D7
  Cenário: Balanço físico com contagem zero
    Dado que o insumo "Peito de Frango Resfriado" tem saldo de 420 kg em 2 lotes
    Quando eu tento registrar um "Balanço Físico (Definir Saldo)" de 0 kg
    Então o sistema não permite registrar o balanço
    E o saldo do insumo não é alterado
    # DÚVIDA D7: a quantidade mínima da movimentação é 0,1 nas três operações,
    # inclusive no balanço. Se a contagem física encontrar 0 kg (o insumo acabou,
    # estragou ou foi perdido), não há como registrar o saldo zero pelo balanço.
    # O balanço deveria aceitar 0? Confirmar com a QA Leader.

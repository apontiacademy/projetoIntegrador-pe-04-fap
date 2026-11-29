# language: pt

@estoque @balanco
Funcionalidade: Balanço físico do estoque
  Como estoquista da UAN
  Quero ajustar o saldo do insumo para a quantidade contada no estoque
  Para que o sistema mostre o que existe de verdade.

  Contexto:
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    E estou logado com um perfil com permissão para movimentar estoque

  @suspeita-bug @D5
  Cenário: Balanço físico define o novo saldo de um insumo com lotes
    Dado que o insumo "Peito de Frango Resfriado" tem saldo de 420 kg em 2 lotes
    Quando eu registro um "Balanço Físico (Definir Saldo)" de 400 kg
    Então o Kardex deve registrar um "ajuste" com saldo novo de 400 kg
    E o saldo exibido do insumo deve ser 400 kg
    # SUSPEITA D5: o balanço e a "Entrada / Reposição Avulsa" não alteram os
    # lotes, e o saldo exibido é recalculado pela soma dos lotes. Pela leitura
    # do código, o saldo exibido pode continuar em 420 kg. Validar no Lab.

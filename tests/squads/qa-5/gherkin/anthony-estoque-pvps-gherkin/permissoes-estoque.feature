# language: pt

@estoque @rbac
Funcionalidade: Permissões de dados financeiros no estoque
  Como gestor da UAN
  Quero que perfis sem acesso financeiro não vejam custos nem o patrimônio do estoque
  Para proteger as informações financeiras da operação.

  Contexto:
    Dado que estou logado com um perfil com permissão para movimentar estoque
    E o meu perfil não tem acesso a dados financeiros

  Cenário: Perfil sem acesso financeiro não vê o patrimônio em estoque
    Quando eu acesso a tela "Estoques e PVPS"
    Então o card "Patrimônio em Estoque" não deve ser exibido
    E o card "Registros Kardex" deve ser exibido no lugar

  @duvida @D6
  Cenário: Perfil sem acesso financeiro não vê o custo na entrada de lote
    Dado que estou na tela "Estoques e PVPS" do Backoffice
    Quando eu abro o formulário "Nova Entrada de Lote (NF-e)" de um insumo
    Então o campo "Custo Unit. (R$)" não deve ser exibido
    # DÚVIDA D6: sem o campo visível, o lote é registrado com o custo médio atual
    # do insumo, e não com o custo real da nota fiscal. Isso é esperado?
    # Confirmar com a QA Leader.

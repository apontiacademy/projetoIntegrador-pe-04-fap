# language: pt

Funcionalidade: Backoffice
  Como pessoa usuária do ERP
  Quero consultar os módulos administrativos
  Para acompanhar e gerenciar a operação conforme meu perfil

  Cenário: Consultar o Painel Geral
    Dado que estou autenticado no Backoffice
    Quando acesso "Painel Geral"
    Então vejo os indicadores de margem, desperdício e pendências
    E vejo os alertas e o desempenho das unidades

  Cenário: Consultar cozinhas e filiais
    Dado que estou autenticado com perfil autorizado
    Quando acesso "Cozinhas & Filiais"
    Então vejo as unidades, seus status, capacidade e dados de operação

  Cenário: Consultar orçamentos
    Dado que estou autenticado no Backoffice
    Quando acesso "Orçamentos"
    Então vejo os indicadores do pipeline e as propostas com seus status
    E vejo somente as ações permitidas para meu perfil

  Cenário: Consultar cardápios
    Dado que estou autenticado no Backoffice
    Quando acesso "Cardápio & Compras"
    Então posso consultar cardápios por período e unidade
    E vejo refeições, receitas e informações de cada cardápio

  Cenário: Consultar fichas técnicas
    Dado que estou autenticado no Backoffice
    Quando acesso "Fichas Técnicas"
    Então posso filtrar ou buscar fichas e POPs
    E vejo dados de rendimento, porção, custo e margem

  Cenário: Consultar estoque e validade dos lotes
    Dado que estou autenticado no Backoffice
    Quando acesso "Estoque & PVPS"
    Então vejo os itens, lotes e respectivas situações de validade
    E posso consultar as abas de requisições, açougue e Kardex

  Cenário: Consultar auditoria de perdas
    Dado que estou autenticado em uma unidade
    Quando acesso "Auditoria de Perdas"
    Então vejo o resumo de desperdício e conformidade
    E vejo os registros ou a mensagem de ausência de pesagens

  Cenário: Consultar expedição Hot Box
    Dado que estou autenticado com perfil autorizado
    Quando acesso "Expedição Hot Box"
    Então vejo as rotas, a conformidade térmica e os desvios sanitários
    E vejo os dados dos despachos

  @confirmar_matriz_rbac
  Esquema do Cenário: Exibir os menus observados conforme o perfil
    Dado que estou autenticado como "<perfil>"
    Então o menu exibe "<menus>"

    Exemplos:
      | perfil        | menus                                                                                 |
      | Administrador | Painel Geral, Cozinhas & Filiais, Orçamentos, Cardápio & Compras, Fichas Técnicas, Estoque & PVPS, Auditoria de Perdas, Expedição Hot Box, Configurações & Equipe |
      | Gerente       | Painel Geral, Orçamentos, Cardápio & Compras, Fichas Técnicas, Estoque & PVPS, Auditoria de Perdas, Expedição Hot Box |
      | Nutricionista | Painel Geral, Orçamentos, Cardápio & Compras, Fichas Técnicas, Estoque & PVPS, Auditoria de Perdas, Expedição Hot Box |
      | Estoquista    | Estoque & PVPS, Auditoria de Perdas                                                    |
      | Financeiro    | Painel Geral, Orçamentos, Cardápio & Compras, Fichas Técnicas, Estoque & PVPS, Auditoria de Perdas |

  # A matriz de menus foi resumida a partir das telas observadas; confirmar com o time.

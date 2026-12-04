# language: pt
Funcionalidade: Pendências de Requisição D-1 e Solicitação de Compras

  Cenário: Consultar o saldo de um item antes da entrega
    Dado que existe uma Requisição D-1 aguardando separação com 65 kg solicitados e 0 kg entregues para um insumo
    Quando consulto a requisição no painel de estoque
    Então a coluna "Pendente" do insumo exibe "65,00 kg"

  Cenário: Consultar o saldo de um item com entrega parcial
    Dado que existe uma Requisição D-1 de teste com 10 kg solicitados e 4 kg já entregues para um insumo
    Quando consulto a requisição no painel de estoque
    Então a coluna "Pendente" do insumo exibe "6,00 kg"

  Cenário: Separar integralmente uma Requisição D-1
    Dado que tenho permissão para editar o estoque e existe uma Requisição D-1 aguardando separação
    Quando seleciono "Liberar / Separar D-1"
    Então o status da requisição passa para "Separada / Em Turno"
    E cada item exibe na coluna "Entregue" a quantidade solicitada
    E a coluna "Pendente" de cada item exibe "0"

  Cenário: Receber integralmente uma Solicitação de Compras
    Dado que tenho permissão para editar o estoque e existe uma Solicitação de Compras aguardando recebimento
    Quando seleciono "Receber Pedido no Estoque"
    Então o status da solicitação passa para "Concluída"
    E cada item exibe na coluna "Entregue" a quantidade solicitada
    E a coluna "Pendente" de cada item exibe "0"

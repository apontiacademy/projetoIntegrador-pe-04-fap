
# language: pt

Funcionalidade: Despensa Rápida do KDS
  Como operador autenticado no KDS
  Quero consultar insumos e registrar retiradas rápidas
  Para acompanhar as baixas de ingredientes durante a operação da cozinha

  Contexto:
    Dado que estou autenticado no KDS
    E acesso a opção Despensa Rápida

  Cenário: Exibir os insumos disponíveis na Despensa Rápida
    Então o sistema apresenta os três insumos disponíveis:
      | Insumo                    | Lote    | Localização             |
      | Batata Monalisa Lavada    | L-91002 | Pré-Preparo Hortifrúti  |
      | Patinho bovino moído      | L-54369 | Almoxarifado Central    |
      | Peito de Frango Resfriado | L-28291 | Câmara Fria 01 (Aves)   |
    E apresenta o saldo de cada insumo
    E disponibiliza as opções de retirada rápida

  Cenário: Consultar insumos pelo filtro Todos Insumos
    Quando seleciono o filtro "Todos Insumos"
    Então o sistema apresenta os três cards de insumos

  @investigacao
  Cenário: Consultar insumos pelo filtro Do Cardápio
    Quando seleciono o filtro "Do Cardápio"
    Então o sistema apresenta os três cards de insumos
    E o contador do filtro permanece em zero

  Cenário: Localizar insumo pelo nome
    Quando pesquiso por "Batata Monalisa Lavada"
    Então o sistema apresenta o card correspondente à batata

  Cenário: Localizar insumo pelo lote
    Quando pesquiso pelo lote "L-54369"
    Então o sistema apresenta o card correspondente ao Patinho bovino moído

  Cenário: Localizar insumo pela localização
    Quando pesquiso por "Câmara Fria 01"
    Então o sistema apresenta o card do Peito de Frango Resfriado

  Cenário: Registrar retirada rápida de um insumo
    Dado que o saldo da Batata Monalisa Lavada é de 300 kg
    Quando aciono a opção de retirada de 1 kg
    Então o sistema registra a baixa de 1 kg
    E apresenta a confirmação da operação
    E atualiza o saldo para 299 kg

  Cenário: Disponibilizar diferentes quantidades para retirada
    Então o card de cada insumo apresenta as opções:
      | Quantidade |
      | 1 kg       |
      | 5 kg       |
      | 10 kg      |

  Cenário: Compartilhar a atualização do saldo entre perfis do KDS
    Dado que o Cozinheiro registra uma retirada de 1 kg de Batata Monalisa Lavada
    Quando a Atendente consulta o mesmo insumo no KDS
    Então o saldo apresentado considera a retirada realizada pelo Cozinheiro

  @investigacao
  Cenário: Comparar o saldo do Peito de Frango entre KDS e Backoffice
    Dado que o KDS apresenta o saldo de 344 kg do Peito de Frango Resfriado
    Quando consulto o mesmo insumo no Backoffice
    Então o Backoffice apresenta o saldo consolidado de 350 kg
    E a diferença de 6 kg permanece como divergência a investigar

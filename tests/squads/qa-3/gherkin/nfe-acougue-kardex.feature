# language: pt
Funcionalidade: Conferir NF-e, beneficiamento de proteína e Kardex no Estoque
  Contexto:
    Dado que o ambiente é o Lab ou HML oficial, com o banco de homologação
    E que Rafael Costa, estoquista, entrou no Backoffice pelo PIN do Lab
    E que o teste usa uma NF-e sintética com um item de proteína e dois lotes
    E que a nota traz 50 kg de peito de frango: lote A com 30 kg e validade em 45 dias, e lote B com 20 kg e validade em 25 dias

  Cenário: E1 - Importar a NF-e sintética e conferir item, lote e validade
    Dado que Rafael abre a janela "Importação de insumos & XML NF-e" pelo botão "Importar"
    Quando carrega o arquivo XML da nota sintética
    Então a prévia mostra o item da nota na tabela
    Quando clica em "Importar 1 insumos"
    Então o item é gravado como alimento da categoria "carnes", em kg, com saldo de 50 kg
    E o lote exibido é o do lote B, seguido de "(+1 lotes)", e a validade exibida é a do lote B
    E o fornecedor e o custo unitário da nota são mantidos

  Cenário: E2 - Conferir a ordem PVPS dos lotes no detalhe do item
    Dado que o item importado aparece na lista de insumos com status "Normal"
    Quando Rafael abre o detalhe do item
    Então a lista "Lotes Ativos Ordenados por PVPS" mostra o lote B antes do lote A
    E cada lote exibe a quantidade e a validade informadas na nota

  Cenário: E3 - Conferir a prévia do beneficiamento antes de salvar
    Dado que Rafael abre a aba "Açougue / Proteínas" e clica em "Registrar Beneficiamento"
    Quando vincula o insumo importado em "Vincular Insumo do Estoque (para Kardex)"
    Então a categoria é "aves" e a meta máxima de perda é 15%
    Quando informa 20 kg de peso bruto, 19,5 kg pós-degelo, 1,5 kg de apara e 0,5 kg de rejeito
    Então a prévia mostra o peso limpo 17,50 kg e o fator de correção real 1.14
    E mostra o selo "OK na Meta"
    E a opção de dar baixa automática do peso bruto no estoque está marcada

  Cenário: E4 - Salvar o beneficiamento e conferir o registro gravado
    Dado que Rafael preencheu o beneficiamento do cenário E3
    Quando clica em "Salvar Beneficiamento"
    Então o registro aparece na lista do Açougue com o nome do corte
    E o registro gravado guarda 20 kg brutos, 17,5 kg líquidos, perda de 2,5 kg e fator de correção 1,14
    E guarda o fornecedor e o lote do insumo vinculado e o status "dentro da meta"

  Cenário: E5 - Auditar a movimentação e os saldos no Kardex
    Dado que o beneficiamento do cenário E4 foi salvo com baixa no estoque
    Quando Rafael abre a aba "Kardex" e busca pelo código do teste
    Então vê uma única movimentação "SAIDA" com a justificativa "Saída Açougue / Beneficiamento"
    E o saldo da movimentação vai de 50 kg para 30 kg
    E o saldo gravado no insumo é igual ao saldo novo da última movimentação
    E cada movimentação parte do saldo final da anterior

  @defeito-conhecido
  Cenário: E6 - Consumir o lote de menor validade na baixa do beneficiamento
    Dado que o beneficiamento do cenário E4 deu baixa de 20 kg no insumo
    Quando Rafael confere os lotes do insumo
    Então o lote B, de validade mais próxima, está com saldo 0 kg
    E o lote A continua com 30 kg
    E a soma dos lotes é igual ao saldo do insumo, 30 kg

  @defeito-conhecido
  Cenário: E7 - Exibir no almoxarifado o saldo depois da baixa
    Dado que o beneficiamento do cenário E4 deu baixa de 20 kg no insumo
    Quando Rafael abre a aba "Itens"
    Então a linha do insumo mostra o saldo 30,0 kg, igual ao Kardex

  Esquema do Cenário: C1 - Conferir o contrato de leitura das tabelas de estoque
    Dado que a API do Lab guarda amostras da tabela "<tabela>"
    Quando consulta a tabela com a contagem total e limite de 5 registros
    Então a resposta é JSON com status 200, ou 206 se houver mais de 5 registros
    E cada registro traz exatamente as colunas do schema v0.4.0, com tipo e nulabilidade corretos
    E a consulta de um único registro pelo "id" devolve o mesmo registro

    Exemplos:
      | tabela                  |
      | ingredients             |
      | stock_movements         |
      | protein_processing_logs |

  Esquema do Cenário: C2 - Recusar a consulta de uma coluna inexistente
    Quando consulta a tabela "<tabela>" pedindo uma coluna que não existe
    Então a API responde 400 com o código "42703" e cita a coluna na mensagem

    Exemplos:
      | tabela                  |
      | ingredients             |
      | stock_movements         |
      | protein_processing_logs |

  Esquema do Cenário: C3 - Gravar, atualizar e remover um registro sintético
    Dado que não existe o registro sintético de teste na tabela "<tabela>"
    Quando grava um registro válido e depois repete a gravação alterando um campo
    Então a API responde 201 nas duas gravações
    E a leitura devolve o registro com o campo atualizado
    Quando remove o registro sintético
    Então a API responde sem conteúdo e a leitura devolve uma lista vazia

    Exemplos:
      | tabela                  |
      | ingredients             |
      | stock_movements         |
      | protein_processing_logs |

  Esquema do Cenário: C4 - Rejeitar valor fora do domínio e campo obrigatório ausente
    Quando grava na tabela "<tabela>" um registro com um valor fora do domínio permitido
    Então a API responde 400 com o código "23514"
    Quando grava na tabela "<tabela>" um registro sem um campo obrigatório
    Então a API responde 400 com o código "23502"

    Exemplos:
      | tabela                  |
      | ingredients             |
      | stock_movements         |
      | protein_processing_logs |

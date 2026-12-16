# language: pt

Funcionalidade: Açougue, requisição D-1 e importação de NF-e

  Contexto:
    Dado que estou no Backoffice
    E estou na tela de Estoques

  @CT325
  Esquema do Cenário: Processar proteína no açougue
    Dado que registro <bruto> kg brutos de <proteina>
    Quando informo <apara> kg de apara e <rejeito> kg de rejeito
    Então o peso limpo deve ser <limpo> kg
    E a perda deve ser <perda>%
    E o status do rendimento deve ser "<status>"

    Exemplos:
      | proteina | bruto | apara | rejeito | limpo | perda | status          |
      | bovino   | 10    | 1     | 0.5     | 8.5   | 15    | dentro_da_meta  |
      | aves     | 10    | 1.5   | 0       | 8.5   | 15    | dentro_da_meta  |
      | aves     | 10    | 1.6   | 0       | 8.4   | 16    | acima_do_limite |

  @CT326
  Cenário: Considerar a quebra do descongelamento
    Dado que registro 10 kg brutos de bovino congelado
    E o peso após o descongelamento é de 9 kg
    Quando informo 0.5 kg de apara
    Então o peso limpo deve ser 8.5 kg
    E a perda total deve ser 1.5 kg

  @CT327
  Esquema do Cenário: Acompanhar a quantidade pendente da requisição D-1
    Dado uma requisição D-1 com <pedido> kg pedidos
    Quando o fornecedor entrega <entregue> kg
    Então a quantidade pendente deve ser <pendente> kg

    Exemplos:
      | pedido | entregue | pendente |
      | 10     | 4        | 6        |
      | 10     | 10       | 0        |
      | 10     | 12       | 0        |

  @CT328
  Cenário: Importar XML da NF-e com vários lotes no mesmo item
    Dado um XML de NF-e com um item que possui 2 lotes no bloco rastro
    Quando importo o XML na entrada de estoque
    Então o item deve ser criado com os 2 lotes
    E os lotes devem ficar ordenados pela validade mais próxima

  @CT329
  Cenário: Importar um XML inválido
    Dado um arquivo XML malformado
    Quando importo o XML na entrada de estoque
    Então devo ver o aviso "O arquivo XML informado não é uma NF-e válida ou está malformado."
    E nenhum item deve ser criado

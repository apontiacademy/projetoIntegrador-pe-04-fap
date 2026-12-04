# language: pt

Funcionalidade: Controle de acesso por perfil e PIN

  @CT030
  Esquema do Cenário: Entrar no Backoffice com cada perfil
    Dado que estou na tela de login na aba "Login"
    Quando entro com o usuário de perfil <perfil>
    Então devo acessar o Backoffice
    E o acesso ao financeiro deve ser <financeiro>

    Exemplos:
      | perfil        | financeiro |
      | admin         | liberado   |
      | gerente       | liberado   |
      | nutricionista | liberado   |
      | financeiro    | liberado   |
      | estoquista    | bloqueado  |

  @CT031
  Esquema do Cenário: Entrar no Terminal Cozinha com PIN válido
    Dado que estou na tela de login na aba "Cozinha PIN"
    Quando digito o PIN <pin>
    Então devo entrar no Terminal KDS como <perfil>

    Exemplos:
      | pin  | perfil     |
      | 8100 | cozinheiro |
      | 8200 | atendente  |

  @CT032
  Cenário: PIN errado no Terminal Cozinha
    Dado que estou na tela de login na aba "Cozinha PIN"
    Quando digito o PIN "0000"
    Então devo ver a mensagem "PIN operacional não reconhecido. Verifique com o gerente da unidade."
    E o visor do PIN deve ser limpo

  @CT033
  Cenário: PIN incompleto no Terminal Cozinha
    Dado que estou na tela de login na aba "Cozinha PIN"
    Quando digito apenas 3 dígitos do PIN
    Então o botão de entrar deve ficar desabilitado
    E o login não deve ser enviado

  @CT034
  Esquema do Cenário: Perfis do chão de fábrica não veem o financeiro
    Dado que entrei no sistema com o PIN do perfil <perfil>
    Quando o Terminal KDS é aberto
    Então não devo ver valores em R$ nem custos
    E não devo conseguir abrir o Backoffice

    Exemplos:
      | perfil     |
      | cozinheiro |
      | atendente  |

# language: pt
# Fontes: SRS v5.0 (seção 1, seção 2 e tabela app_users), portal APONTI (operadores do Lab).
# @confirmar-lab  = validar no Lab antes de automatizar
# @explorar       = confirmar se a funcionalidade existe no Lab; se não existir, remover o cenário
# @sem-credencial = depende de conta restrita ao Tech Lead (isMasterAdmin)

@backoffice @usuarios @rbac
Funcionalidade: Gestão de usuários e perfis (Config RBAC)
  Como supervisor com permissão de administração
  Quero consultar e gerenciar os usuários e seus perfis
  Para manter o acesso de cada pessoa coerente com a matriz RBAC

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"

  @smoke @confirmar-lab
  Esquema do Cenário: Listagem exibe os operadores da operadora piloto com seus perfis
    Dado que estou autenticado no Backoffice como "admin"
    Quando abro a listagem de usuários
    Então vejo o operador "<operador>" com o perfil "<perfil>"

    Exemplos:
      | operador           | perfil        |
      | Helena Tavares     | admin         |
      | Carlos Henrique    | gerente       |
      | Dra. Beatriz Moura | nutricionista |
      | Rafael Costa       | estoquista    |
      | Juliana Prado      | financeiro    |
      | Chef Antônio Silva | cozinheiro    |
      | Larissa Gomes      | atendente     |

  @seguranca @sem-credencial
  Cenário: Contas isMasterAdmin ficam ocultas da listagem
    Dado que estou autenticado no Backoffice como "admin"
    Quando abro a listagem de usuários
    Então nenhuma conta isMasterAdmin é exibida

  @negativo @confirmar-lab
  Esquema do Cenário: Perfil sem permissão não acessa a gestão de usuários
    Dado que estou autenticado no Backoffice como "<perfil>"
    Quando procuro a gestão de usuários e perfis (Config RBAC)
    Então a opção não está disponível ou o acesso é negado

    Exemplos:
      | perfil        |
      | gerente       |
      | nutricionista |
      | estoquista    |
      | financeiro    |

  # ---------- A explorar no Lab ----------
  # Campos da tabela app_users: e-mail, nome completo, perfil, unidade, PIN (4 dígitos).
  # O Lab é compartilhado: remover ao final qualquer usuário criado nos testes.

  @explorar @confirmar-lab
  Cenário: Admin cadastra um usuário com dados válidos
    Dado que estou autenticado no Backoffice como "admin"
    Quando cadastro um usuário com nome, e-mail, perfil, unidade e PIN de 4 dígitos válidos
    Então o usuário aparece na listagem com o perfil informado

  @explorar @negativo @limite @confirmar-lab
  Esquema do Cenário: Cadastro de usuário com PIN fora do formato é recusado
    Dado que estou autenticado no Backoffice como "admin"
    Quando tento cadastrar um usuário com o PIN "<pin>"
    Então o cadastro é recusado
    E vejo uma mensagem de validação do PIN

    Exemplos:
      | pin   | observação |
      | 123   | 3 dígitos  |
      | 12345 | 5 dígitos  |
      | 12a4  | com letra  |

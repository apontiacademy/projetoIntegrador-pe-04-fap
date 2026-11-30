# language: pt
# Fontes: SRS v5.0 (seções 1 e 2), src/components/PermissionsAdminView.tsx, src/services/authService.ts.
# Subabas da tela de permissões: "Matriz RBAC", "Equipe & PINs (N)", "Marca & White-Label", "Backup & Ambiente".
# @confirmar-lab  = validar no Lab antes de automatizar
# @bug-candidato  = comportamento lido no código que diverge do SRS ou representa risco
# @sem-credencial = depende de conta restrita ao Tech Lead (isMasterAdmin)
# @restaurar      = deixa dado no Lab compartilhado; desfazer ao final do teste

@backoffice @usuarios @rbac
Funcionalidade: Equipe, PINs e Matriz RBAC
  Como administrador no Backoffice
  Quero consultar e gerenciar colaboradores e permissões por perfil
  Para manter o acesso de cada pessoa coerente com a matriz RBAC

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"

  # ======================= Equipe & PINs =======================

  @smoke @confirmar-lab
  Esquema do Cenário: A subaba Equipe & PINs lista os operadores da operadora piloto
    Dado que estou autenticado no Backoffice como "admin"
    Quando abro a subaba "Equipe & PINs"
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

  @confirmar-lab
  Cenário: O contador da subaba corresponde à quantidade de colaboradores listados
    Dado que estou autenticado no Backoffice como "admin"
    Quando abro a subaba "Equipe & PINs"
    Então o título da subaba exibe "(7)"
    E a lista mostra 7 colaboradores

  @seguranca @sem-credencial
  Cenário: Contas isMasterAdmin ficam ocultas da listagem
    Dado que estou autenticado no Backoffice como "admin"
    Quando abro a subaba "Equipe & PINs"
    Então nenhuma conta isMasterAdmin é exibida

  @confirmar-lab
  Cenário: Buscar colaborador por nome filtra a lista
    Dado que estou autenticado no Backoffice como "admin"
    E abri a subaba "Equipe & PINs"
    Quando digito "Larissa" no campo "Buscar colaborador por nome, e-mail ou cargo..."
    Então vejo apenas o colaborador "Larissa Gomes"

  @negativo @confirmar-lab
  Esquema do Cenário: Perfil sem permissão não acessa a gestão de colaboradores
    Dado que estou autenticado no Backoffice como "<perfil>"
    Quando procuro a tela de permissões (Config RBAC)
    Então a opção não está disponível ou o acesso é negado

    Exemplos:
      | perfil        |
      | gerente       |
      | nutricionista |
      | estoquista    |
      | financeiro    |

  # ======================= Novo Colaborador =======================

  @restaurar @confirmar-lab
  Cenário: Admin cadastra um colaborador com dados válidos
    Dado que estou autenticado no Backoffice como "admin"
    E abri a subaba "Equipe & PINs"
    Quando clico em "Novo Colaborador"
    E preencho nome, e-mail, senha, perfil e unidade com valores válidos
    E confirmo o cadastro
    Então vejo a mensagem "Colaborador cadastrado com sucesso."
    E o colaborador aparece na lista e o contador da subaba aumenta em 1

  @negativo @limite @confirmar-lab
  Esquema do Cenário: Cadastro de colaborador com dado inválido é recusado
    Dado que estou autenticado no Backoffice como "admin"
    E abri o formulário "Cadastrar Novo Colaborador"
    Quando preencho o nome "<nome>", o e-mail "<e-mail>" e a senha "<senha>"
    E confirmo o cadastro
    Então vejo a mensagem "<mensagem>"
    E o colaborador não é criado

    Exemplos:
      | nome   | e-mail                   | senha | mensagem                                      |
      | A      | novo.qa@bondegusto.com.br | abcd | O nome deve ter pelo menos 2 caracteres.      |
      | Ana    | sem-arroba               | abcd  | Informe um e-mail válido.                     |
      | Ana    | novo.qa@bondegusto.com.br | abc  | A senha deve conter no mínimo 4 caracteres.   |
      | Ana    | chef@gastrolab.com.br    | abcd  | Este e-mail já pertence a um usuário cadastrado. |

  @limite @restaurar @confirmar-lab
  Cenário: Os valores mínimos permitidos são aceitos (nome com 2 caracteres e senha com 4)
    Dado que estou autenticado no Backoffice como "admin"
    E abri o formulário "Cadastrar Novo Colaborador"
    Quando preencho o nome "Ana", um e-mail inédito e a senha "abcd"
    E confirmo o cadastro
    Então vejo a mensagem "Colaborador cadastrado com sucesso."

  @restaurar @confirmar-lab
  Cenário: Colaborador recém-cadastrado entra por e-mail e senha
    Dado que o admin cadastrou um colaborador com o perfil "gerente"
    Quando esse colaborador faz login na aba "Escritório" com o e-mail e a senha cadastrados
    Então a autenticação é aceita

  @bug-candidato @confirmar-lab
  Cenário: Colaborador cadastrado pela tela não consegue entrar por PIN
    # authService.createUser não recebe nem grava PIN, embora app_users tenha a coluna pin.
    Dado que o admin cadastrou um colaborador com o perfil "cozinheiro"
    Quando procuro o PIN desse colaborador na subaba "Equipe & PINs"
    Então o colaborador possui um PIN de 4 dígitos para entrar na aba "Cozinha PIN"

  @restaurar @confirmar-lab
  Cenário: Revogar o acesso remove o colaborador e impede novo login
    Dado que o admin cadastrou um colaborador de teste
    Quando clico em revogar o acesso desse colaborador
    E confirmo em "Revogar Acesso" na pergunta "Revogar acesso do colaborador?"
    Então vejo a mensagem "Acesso de" seguida do nome do colaborador e "revogado."
    E o colaborador sai da lista
    E o login com o e-mail dele retorna "Usuário não encontrado. Verifique o e-mail ou crie uma nova conta."

  @seguranca @bug-candidato @restaurar @confirmar-lab
  Cenário: E-mail contendo "cesic" não concede o perfil de administrador da plataforma
    # authService.login define isMasterAdmin quando o e-mail contém "cesic" (caminho do Supabase).
    Dado que o admin cadastrou um colaborador com o perfil "gerente" e o e-mail "qa5@cesic-teste.com.br"
    Quando esse colaborador faz login na aba "Escritório"
    Então ele entra com o perfil "gerente"
    E não existe acesso ao portal CESIC Master

  # ======================= Matriz RBAC editável =======================

  @restaurar @confirmar-lab
  Cenário: Admin altera uma permissão do perfil e a alteração vale no próximo acesso
    Dado que estou autenticado no Backoffice como "admin"
    E abri a subaba "Matriz RBAC" e selecionei o perfil "gerente"
    Quando desmarco o acesso ao Dashboard e clico em "Aplicar Alterações"
    Então vejo a mensagem "Matriz de permissões RBAC salva e aplicada."
    E o gerente deixa de ver o Dashboard ao entrar

  @kds @negativo @confirmar-lab
  Cenário: Habilitar módulos na matriz não libera o Backoffice para cozinheiros e atendentes
    # A tela informa que cozinheiros e atendentes sempre operam travados no Modo KDS.
    Dado que o admin habilitou módulos do Backoffice para o perfil "cozinheiro" na Matriz RBAC
    Quando o cozinheiro entra pelo PIN "8100"
    Então ele permanece exclusivamente no Terminal KDS

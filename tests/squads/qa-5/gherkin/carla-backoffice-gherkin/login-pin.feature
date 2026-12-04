# language: pt
# Fontes: SRS v5.0 (RF-004), src/services/authService.ts, src/components/LoginView.tsx,
#         src/App.tsx (applyUserContext), src/components/KitchenKioskView.tsx, BDD 02 oficial.
# Tags de controle:
#   @confirmar-lab  = comportamento lido no código ou inferido do SRS; validar no Lab antes de automatizar
#   @bug-candidato  = o código diverge do SRS ou representa risco; se o Lab confirmar, vai para a Matriz de Bugs
#   @sem-credencial = depende de conta restrita ao Tech Lead (isMasterAdmin)
#   @lento          = o teste precisa esperar 60 segundos
#   @prd-leitura    = só consulta visual no PRD; nunca escrever dados no PRD
# Credenciais: usar as do /portal-aponti. Não versionar senhas neste repositório.

@login @rbac
Funcionalidade: Autenticação por e-mail e por PIN com roteamento Dual-Shell
  Como QA do GastroCore ERP v0.4.0
  Quero validar o login do escritório (e-mail e senha) e da cozinha (PIN de 4 dígitos)
  Para garantir que cada perfil chegue apenas ao shell que lhe é permitido

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"

  # ======================= Aba "Escritório" (e-mail e senha) =======================

  @smoke @backoffice @confirmar-lab
  Esquema do Cenário: Perfil com acesso ao Backoffice cai na sua tela inicial
    Dado que estou na aba "Escritório" da tela de login
    Quando informo o e-mail e a senha válidos do perfil "<perfil>"
    E clico em "Entrar no Sistema"
    Então sou direcionado ao Backoffice na tela "<tela inicial>"

    Exemplos:
      | perfil        | tela inicial |
      | admin         | Dashboard    |
      | gerente       | Dashboard    |
      | nutricionista | Cardápio     |
      | estoquista    | Estoque      |
      | financeiro    | Dashboard    |

  @kds @confirmar-lab
  Esquema do Cenário: Perfil operacional que entra pelo e-mail fica travado no KDS
    Dado que estou na aba "Escritório" da tela de login
    Quando informo o e-mail e a senha válidos do perfil "<perfil>"
    E clico em "Entrar no Sistema"
    Então sou direcionado exclusivamente ao Terminal KDS em tema escuro (Dark-First)
    E vejo o botão "Sair"
    E o botão "Segure p/ Backoffice" NÃO existe no DOM

    Exemplos:
      | perfil     |
      | cozinheiro |
      | atendente  |

  @limite @confirmar-lab
  Cenário: E-mail com maiúsculas e espaços e senha com espaços nas pontas são aceitos
    Dado que estou na aba "Escritório" da tela de login
    Quando informo o e-mail "  GERENTE@GastroLab.com.br  " e a senha válida do gerente com espaços nas pontas
    E clico em "Entrar no Sistema"
    Então a autenticação é aceita

  @limite @confirmar-lab
  Cenário: A senha diferencia maiúsculas de minúsculas
    Dado que estou na aba "Escritório" da tela de login
    Quando informo o e-mail do perfil "admin" com a senha válida escrita toda em minúsculas
    E clico em "Entrar no Sistema"
    Então a autenticação é recusada

  @confirmar-lab
  Cenário: O e-mail legado do admin continua sendo aceito
    # O código converte admin@gastrocore.com.br para admin@gastrolab.com.br.
    Dado que estou na aba "Escritório" da tela de login
    Quando informo o e-mail "admin@gastrocore.com.br" e a senha válida do admin
    E clico em "Entrar no Sistema"
    Então a autenticação é aceita

  @negativo
  Cenário: Senha incorreta é recusada com mensagem do perfil de demonstração
    Dado que estou na aba "Escritório" da tela de login
    Quando informo o e-mail do perfil "gerente" com uma senha incorreta
    E clico em "Entrar no Sistema"
    Então vejo a mensagem "Senha incorreta para este perfil de demonstração."
    E permaneço na tela de login

  @negativo
  Cenário: E-mail não cadastrado é recusado
    Dado que estou na aba "Escritório" da tela de login
    Quando informo um e-mail que não está cadastrado e uma senha qualquer
    E clico em "Entrar no Sistema"
    Então vejo a mensagem "Usuário não encontrado. Verifique o e-mail ou crie uma nova conta."
    E permaneço na tela de login

  @negativo @limite @confirmar-lab
  Cenário: Login com os campos vazios não autentica
    Dado que estou na aba "Escritório" da tela de login
    Quando clico em "Entrar no Sistema" sem preencher e-mail e senha
    Então a autenticação não ocorre

  # ======================= Aba "Novo Acesso" =======================

  @confirmar-lab
  Cenário: Novo Acesso mostra a política B2B e não oferece auto cadastro
    Dado que estou na tela de login
    Quando abro a aba "Novo Acesso"
    Então vejo a "Política de Acesso Corporativo B2B"
    E vejo a orientação para solicitar cadastro ao Administrador da unidade
    E vejo o link "Falar com o Suporte CESIC"
    E não existe formulário de cadastro

  # ======================= Acesso rápido (apenas fora de produção) =======================

  @confirmar-lab
  Cenário: Ambientes de teste exibem o painel de acesso rápido por perfil
    Dado que estou na tela de login do Lab
    Então vejo o painel "Ambiente de Testes • Bondegusto Refeições"
    E vejo a seção "1. Backoffice Executivo & Técnico" com admin, nutricionista, gerente, estoquista e financeiro
    E vejo a seção "2. Chão de Fábrica • Terminal KDS (Zero R$)" com cozinheiro e atendente
    E os cartões do cozinheiro e do atendente exibem os PINs "8100" e "8200"

  @confirmar-lab
  Cenário: Clicar no cartão de um perfil entra sem digitar senha
    Dado que estou na tela de login do Lab
    Quando clico no cartão do perfil "gerente"
    Então sou direcionado ao Backoffice na tela "Dashboard"

  @seguranca @prd-leitura @confirmar-lab
  Cenário: Produção não exibe o painel de acesso rápido nem os PINs
    Dado que abro a tela de login do ambiente de produção (somente leitura)
    Então não vejo o painel "Ambiente de Testes • Bondegusto Refeições"
    E não vejo nenhum PIN na tela

  # ======================= Aba "Cozinha PIN" =======================

  @pin
  Cenário: A aba Cozinha PIN apresenta o teclado numérico e o visor de 4 posições
    Dado que estou na tela de login
    Quando abro a aba "Cozinha PIN"
    Então vejo o texto "Digite seu PIN de 4 dígitos para abrir o Terminal KDS"
    E vejo o "Visor de PIN" com 4 posições vazias
    E vejo os botões de 0 a 9, "Apagar dígito" e o botão de confirmar

  @pin @limite
  Cenário: O botão de confirmar só habilita com 4 dígitos
    Dado que abri a aba "Cozinha PIN"
    Quando digito 3 dígitos no teclado
    Então o botão de confirmar está desabilitado
    E o visor mostra 3 posições preenchidas

  @pin
  Cenário: Apagar dígito remove apenas o último
    Dado que abri a aba "Cozinha PIN"
    Quando digito "8", "1" e "0" no teclado
    E toco em "Apagar dígito"
    Então o visor mostra 2 posições preenchidas

  @smoke @pin @kds
  Esquema do Cenário: Perfil operacional entra por PIN e fica travado no KDS
    Dado que abri a aba "Cozinha PIN"
    Quando digito o PIN "<pin>" do perfil "<perfil>" no teclado
    Então o login é enviado automaticamente ao digitar o 4º dígito
    E sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)
    E o botão "Segure p/ Backoffice" NÃO existe no DOM

    Exemplos:
      | perfil     | pin  |
      | cozinheiro | 8100 |
      | atendente  | 8200 |

  @pin @confirmar-lab
  Esquema do Cenário: Perfil com acesso ao Backoffice que digita o PIN cai no Backoffice
    # Divergência de texto: a aba promete "abrir o Terminal KDS", mas o código roteia
    # perfis que não são operacionais para a mesma tela inicial do login por e-mail.
    Dado que abri a aba "Cozinha PIN"
    Quando digito o PIN "<pin>" do perfil "<perfil>" no teclado
    Então a autenticação é aceita
    E sou direcionado ao Backoffice na tela "<tela inicial>"

    Exemplos:
      | perfil        | pin  | tela inicial |
      | admin         | 7100 | Dashboard    |
      | gerente       | 7200 | Dashboard    |
      | nutricionista | 7300 | Cardápio     |
      | estoquista    | 7400 | Estoque      |
      | financeiro    | 7500 | Dashboard    |

  @negativo @pin
  Cenário: PIN inexistente é recusado e o visor é limpo
    Dado que abri a aba "Cozinha PIN"
    Quando digito um PIN de 4 dígitos que não pertence a nenhum perfil
    Então vejo a mensagem "PIN operacional não reconhecido. Verifique com o gerente da unidade."
    E o visor volta a ficar vazio
    E nenhum shell é aberto

  # ======================= Bloqueio anti força bruta (RF-004) =======================

  @negativo @pin @seguranca
  Cenário: Após 5 PINs inválidos seguidos, até o PIN correto é recusado
    Dado que abri a aba "Cozinha PIN"
    Quando digito 5 PINs inválidos seguidos
    E digito o PIN válido "8100"
    Então vejo a mensagem "Muitas tentativas inválidas. Aguarde" seguida da contagem em segundos (no máximo 60s)
    E permaneço na tela de PIN

  @pin @seguranca @limite
  Cenário: 4 PINs inválidos seguidos ainda não acionam o bloqueio
    Dado que abri a aba "Cozinha PIN"
    Quando digito 4 PINs inválidos seguidos
    E digito o PIN válido "8100"
    Então sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)

  @pin @seguranca @limite @confirmar-lab
  Cenário: Um PIN válido zera o contador de erros
    Dado que abri a aba "Cozinha PIN"
    E digitei 4 PINs inválidos seguidos
    E entrei com o PIN válido "8100" e depois cliquei em "Sair"
    Quando digito 4 PINs inválidos seguidos
    E digito o PIN válido "8100"
    Então sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)

  @pin @seguranca @lento @confirmar-lab
  Cenário: Passados 60 segundos o PIN correto volta a funcionar
    Dado que o bloqueio foi acionado por 5 PINs inválidos seguidos
    Quando aguardo 60 segundos
    E digito o PIN válido "8100"
    Então sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)

  @negativo @pin @seguranca @bug-candidato @confirmar-lab
  Cenário: O bloqueio de 60 segundos não pode ser contornado abrindo outra aba
    # O contador fica no sessionStorage do navegador (authService.loginWithPin).
    Dado que o bloqueio foi acionado por 5 PINs inválidos seguidos
    Quando abro uma nova aba do Lab e digito o PIN válido "8100"
    Então o bloqueio de 60 segundos continua valendo

  @negativo @pin @seguranca @sem-credencial
  Cenário: Conta isMasterAdmin nunca autentica por PIN
    Dado que existe uma conta isMasterAdmin (credencial restrita ao Tech Lead)
    Quando tento autenticar essa conta pela aba "Cozinha PIN"
    Então a autenticação é recusada

  # ======================= Dentro do KDS =======================

  @kds @pin @confirmar-lab
  Cenário: Trocar PIN no KDS troca o operador logado
    Dado que estou no Terminal KDS como "cozinheiro"
    Quando toco em "Trocar PIN" e digito o PIN "8200" do atendente
    Então o terminal passa a operar como "atendente"

  @kds @pin @negativo @confirmar-lab
  Cenário: Trocar PIN com um PIN inválido mostra o erro e limpa o visor
    Dado que estou no Terminal KDS como "cozinheiro"
    Quando toco em "Trocar PIN" e digito um PIN inexistente
    Então vejo a mensagem "PIN operacional não reconhecido. Verifique com o gerente da unidade."
    E o visor volta a ficar vazio

  @kds @limite @confirmar-lab
  Esquema do Cenário: Supervisor volta ao Backoffice segurando o botão por 1,2 segundo
    Dado que abri o Terminal KDS pelo Backoffice como "gerente"
    E vejo o botão "Segure p/ Backoffice"
    Quando seguro o botão por <tempo> segundos
    Então <resultado>

    Exemplos:
      | tempo | resultado                                              |
      | 1,0   | permaneço no Terminal KDS e o progresso volta a zero   |
      | 1,2   | retorno ao Backoffice                                  |
      | 1,5   | retorno ao Backoffice                                  |

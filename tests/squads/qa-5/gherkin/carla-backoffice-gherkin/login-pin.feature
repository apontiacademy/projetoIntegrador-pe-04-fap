# language: pt
# Fontes: SRS v5.0 (RF-004, seção 1), Fluxograma 4 (authService.ts), BDD 02 oficial.
# Tags de controle:
#   @confirmar-lab  = resultado esperado inferido do SRS; validar no Lab antes de automatizar
#   @sem-credencial = depende de conta restrita ao Tech Lead (isMasterAdmin)
# Credenciais: usar as do /portal-aponti. Não versionar senhas neste repositório.

@login @rbac
Funcionalidade: Autenticação por e-mail e por PIN com roteamento Dual-Shell
  Como QA do GastroCore ERP v0.4.0
  Quero validar o login do escritório (e-mail) e da cozinha (PIN de 4 dígitos)
  Para garantir que cada perfil chegue apenas ao shell que lhe é permitido

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"

  # ---------- Login por e-mail (Shell 1: Backoffice Light-First) ----------

  @smoke @backoffice
  Esquema do Cenário: Perfil com acesso ao Backoffice entra pelo login do escritório
    Dado que estou na tela de login do escritório
    Quando entro com e-mail e senha válidos do perfil "<perfil>"
    Então sou direcionado ao Backoffice
    E o Backoffice é exibido em tema claro (Light-First)

    Exemplos:
      | perfil        |
      | admin         |
      | gerente       |
      | nutricionista |
      | estoquista    |
      | financeiro    |

  @kds @confirmar-lab
  Esquema do Cenário: Perfil operacional que entra pelo e-mail fica travado no KDS
    Dado que estou na tela de login do escritório
    Quando entro com e-mail e senha válidos do perfil "<perfil>"
    Então sou direcionado exclusivamente ao Terminal KDS em tema escuro (Dark-First)
    E não existe caminho para o Backoffice

    Exemplos:
      | perfil     |
      | cozinheiro |
      | atendente  |

  @negativo
  Cenário: Senha incorreta é recusada
    Dado que estou na tela de login do escritório
    Quando informo o e-mail do perfil "gerente" com uma senha incorreta
    Então a autenticação é recusada
    E permaneço na tela de login
    E vejo uma mensagem de credenciais inválidas

  @negativo
  Cenário: E-mail não cadastrado é recusado
    Dado que estou na tela de login do escritório
    Quando informo um e-mail que não está cadastrado
    Então a autenticação é recusada
    E permaneço na tela de login

  @negativo @limite
  Cenário: Login sem preencher e-mail e senha não é enviado
    Dado que estou na tela de login do escritório
    Quando tento entrar com os campos vazios
    Então a autenticação não ocorre
    E vejo a indicação de campos obrigatórios

  # ---------- Login por PIN (Shell 2: KDS Chão de Fábrica Dark-First) ----------

  @smoke @pin @kds
  Esquema do Cenário: Perfil operacional entra por PIN e fica travado no KDS
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo o PIN "<pin>" do perfil "<perfil>"
    Então sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)
    E o botão "Segure p/ Backoffice" NÃO existe no DOM

    Exemplos:
      | perfil     | pin  |
      | cozinheiro | 8100 |
      | atendente  | 8200 |

  @pin @kds @confirmar-lab
  Esquema do Cenário: Perfil com acesso ao Backoffice também autentica por PIN no KDS
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo o PIN "<pin>" do perfil "<perfil>"
    Então a autenticação é aceita
    E acesso o Terminal KDS em tema escuro (Dark-First)

    Exemplos:
      | perfil        | pin  |
      | admin         | 7100 |
      | gerente       | 7200 |
      | nutricionista | 7300 |
      | estoquista    | 7400 |

  @pin @confirmar-lab
  Cenário: Financeiro tem apenas o Backoffice como shell permitido
    # Hipótese: o PIN 7500 não leva ao KDS. Confirmar o comportamento real no Lab.
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo o PIN "7500" do perfil "financeiro"
    Então não acesso o Terminal KDS

  @pin @kds @limite @confirmar-lab
  Esquema do Cenário: Supervisor volta ao Backoffice segurando o botão pelo tempo mínimo
    Dado que estou no Terminal KDS autenticado como "gerente" pelo PIN "7200"
    Quando seguro o botão "Segure p/ Backoffice" por <tempo> segundos
    Então <resultado>

    Exemplos:
      | tempo | resultado                 |
      | 1,0   | permaneço no Terminal KDS |
      | 1,2   | retorno ao Backoffice     |
      | 1,5   | retorno ao Backoffice     |

  # ---------- PIN: negativos e segurança ----------

  @negativo @pin
  Cenário: PIN inexistente é recusado
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo um PIN de 4 dígitos que não pertence a nenhum perfil
    Então a autenticação é recusada
    E permaneço na tela de PIN
    E nenhum shell é aberto

  @negativo @pin @limite @confirmar-lab
  Esquema do Cenário: PIN fora do formato de 4 dígitos não autentica
    # Observar se o campo limita a digitação; ajustar o resultado esperado ao SRS.
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo o PIN "<entrada>"
    Então a autenticação não ocorre

    Exemplos:
      | entrada | observação             |
      | 810     | 3 dígitos (um a menos) |
      | 81000   | 5 dígitos (um a mais)  |
      | 81a0    | contém letra           |
      |         | vazio                  |

  @negativo @pin @seguranca
  Cenário: 5 PINs inválidos seguidos acionam o bloqueio de 60 segundos
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo 5 PINs inválidos seguidos
    Então o sistema bloqueia novas tentativas por 60 segundos

  @negativo @pin @seguranca @confirmar-lab
  Cenário: PIN correto durante o bloqueio também é recusado
    Dado que o bloqueio de 60 segundos foi acionado por 5 PINs inválidos
    Quando informo o PIN válido "8100" antes de 60 segundos
    Então a autenticação é recusada

  @pin @seguranca @confirmar-lab
  Cenário: Após 60 segundos o PIN correto volta a funcionar
    Dado que o bloqueio de 60 segundos foi acionado por 5 PINs inválidos
    Quando aguardo 60 segundos
    E informo o PIN válido "8100"
    Então sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)

  @pin @seguranca @limite
  Cenário: 4 PINs inválidos seguidos ainda não acionam o bloqueio
    Dado que acesso a aba "Cozinha PIN" na tela de login
    Quando informo 4 PINs inválidos seguidos
    E informo o PIN válido "8100"
    Então sou direcionado exclusivamente ao Shell KDS Chão de Fábrica (tema Dark-First)

  @negativo @pin @seguranca @sem-credencial
  Cenário: Conta isMasterAdmin nunca autentica por PIN
    Dado que existe uma conta isMasterAdmin (credencial restrita ao Tech Lead)
    Quando tento autenticar essa conta pela aba "Cozinha PIN"
    Então a autenticação é recusada

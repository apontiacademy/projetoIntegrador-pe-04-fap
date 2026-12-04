
# language: pt

Funcionalidade: Autenticação e gerenciamento de sessão por PIN
  Como operador do KDS
  Quero acessar o sistema utilizando meu PIN
  Para executar as operações autorizadas ao meu perfil e à minha unidade

  Contexto:
    Dado que estou na página inicial do ambiente HML
    E acesso a opção de autenticação por PIN do KDS

  Cenário: Acessar o KDS como Cozinheiro
    Quando informo o PIN válido do perfil Cozinheiro
    Então o sistema autentica o operador Mestre Batista
    E apresenta o perfil Cozinheiro
    E associa a sessão à unidade IND-01

  Cenário: Acessar o KDS como Atendente
    Quando informo o PIN válido do perfil Atendente
    Então o sistema autentica a operadora Camila Duarte
    E apresenta o perfil Atendente
    E associa a sessão à unidade ESC-03

  Cenário: Tentar acessar o KDS com PIN inválido
    Quando informo um PIN operacional inválido
    Então o sistema não permite o acesso
    E apresenta a mensagem
      "PIN operacional não reconhecido. Verifique com o gerente da unidade."

  Cenário: Bloquear autenticação após cinco tentativas inválidas
    Quando realizo cinco tentativas consecutivas com PIN inválido
    Então o sistema ativa o bloqueio temporário
    E apresenta uma mensagem informando o tempo restante para nova tentativa

  Cenário: Impedir autenticação durante o bloqueio temporário
    Dado que o bloqueio temporário por tentativas inválidas está ativo
    Quando informo um PIN operacional correto
    Então o sistema impede a autenticação
    E informa que devo aguardar o término do bloqueio

  Cenário: Permitir autenticação após o término do bloqueio
    Dado que o bloqueio temporário por tentativas inválidas foi ativado
    E o período de bloqueio terminou
    Quando informo um PIN operacional correto
    Então o sistema permite o acesso ao KDS

  Cenário: Trocar de Cozinheiro para Atendente
    Dado que o Cozinheiro Mestre Batista está autenticado na unidade IND-01
    Quando utilizo a opção Trocar PIN
    E informo o PIN válido do perfil Atendente
    Então o sistema autentica a operadora Camila Duarte
    E apresenta o perfil Atendente
    E atualiza a unidade para ESC-03

  Cenário: Trocar de Atendente para Cozinheiro
    Dado que a Atendente Camila Duarte está autenticada na unidade ESC-03
    Quando utilizo a opção Trocar PIN
    E informo o PIN válido do perfil Cozinheiro
    Então o sistema autentica o operador Mestre Batista
    E apresenta o perfil Cozinheiro
    E atualiza a unidade para IND-01

  Cenário: Encerrar a sessão do KDS
    Dado que um operador está autenticado no KDS
    Quando seleciona a opção Sair
    Então o sistema encerra a sessão
    E retorna à página inicial do ambiente HML


# language: pt

Funcionalidade: Controle de acesso por perfil no KDS
  Como responsável pela segurança do sistema
  Quero disponibilizar as funcionalidades conforme o perfil autenticado
  Para limitar o acesso às operações autorizadas

  Cenário: Disponibilizar os módulos operacionais para o perfil Cozinheiro
    Dado que o operador Mestre Batista está autenticado
    E sua sessão está associada à unidade IND-01
    Então o sistema apresenta os módulos:
      | Módulo              |
      | Fila KDS            |
      | Balança Desperdício |
      | Temperatura RDC     |
      | Despensa Rápida     |

  Cenário: Disponibilizar os módulos operacionais para o perfil Atendente
    Dado que a operadora Camila Duarte está autenticada
    E sua sessão está associada à unidade ESC-03
    Então o sistema apresenta os módulos:
      | Módulo              |
      | Fila KDS            |
      | Balança Desperdício |
      | Temperatura RDC     |
      | Despensa Rápida     |

  Cenário: Não apresentar menu de Backoffice no KDS
    Dado que estou autenticado com um perfil operacional
    Quando consulto a navegação do KDS
    Então o sistema não apresenta um menu de acesso ao Backoffice

  Cenário: Restringir informações financeiras no ambiente KDS
    Dado que estou autenticado com um perfil operacional
    Quando consulto a Fila KDS
    Então o sistema não apresenta preços de venda
    E não apresenta custos de ingredientes
    E não apresenta valores de CMV

  @investigacao
  Cenário: Disponibilizar Despensa Rápida para o perfil Atendente
    Dado que estou autenticado com o perfil Atendente
    Quando acesso a opção Despensa Rápida
    Então o sistema apresenta os insumos disponíveis
    E permite executar retiradas rápidas
    E registra as baixas realizadas no Kardex
    E o comportamento deve ser confrontado com a matriz de permissões da SRS

  @nao_validado
  Cenário: Registrar limitação na validação de acesso direto ao Backoffice
    Dado que estou utilizando o fluxo de autenticação disponível no HML
    Quando tento validar o acesso ao Backoffice com um perfil operacional
    Então não consigo concluir a validação pelo fluxo disponível
    E a permissão de acesso direto permanece pendente de verificação

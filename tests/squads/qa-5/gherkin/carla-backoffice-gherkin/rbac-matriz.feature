# language: pt
# Fontes: SRS v5.0 seção 2 (matriz oficial, getRoleCapabilities), src/data/permissionsData.ts, src/App.tsx (isTabAllowed).
# O "Resultado Esperado" segue o SRS. Onde o código diverge do SRS, o cenário leva @bug-candidato.
# Valores de "acesso" copiados literalmente da matriz:
#   Sim | Não | Leitura | Custos | Eventos | Hot Box | Despensa | POP (KDS) | Fila KDS | Sim (kg)
# @confirmar-lab = validar no Lab antes de automatizar | @bug-candidato = código diverge do SRS

@rbac @matriz
Funcionalidade: Matriz de capacidades e acesso por perfil (RBAC Dual-Shell)
  Como QA do GastroCore ERP v0.4.0
  Quero conferir o que cada um dos 7 perfis pode acessar
  Para garantir que a matriz oficial do SRS seja respeitada pela interface

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"

  # ---------- Shell permitido ----------

  @smoke
  Esquema do Cenário: Shell permitido por perfil
    Dado que estou autenticado como o perfil "<perfil>"
    Quando consulto a quais shells tenho acesso
    Então o shell permitido é "<shell>"

    Exemplos:
      | perfil        | shell            |
      | admin         | Backoffice + KDS |
      | gerente       | Backoffice + KDS |
      | nutricionista | Backoffice + KDS |
      | cozinheiro    | Somente KDS      |
      | estoquista    | Backoffice + KDS |
      | financeiro    | Backoffice       |
      | atendente     | Somente KDS      |

  # ---------- Capacidades por perfil ----------

  Cenário: Capacidades do perfil admin
    Dado que estou autenticado como o perfil "admin"
    Então as capacidades do perfil são:
      | módulo                          | acesso |
      | Dashboard Executivo             | Sim    |
      | Banco de Receitas / Fichas      | Sim    |
      | Planejador de Cardápios         | Sim    |
      | Estoque, Lotes PVPS & Kardex    | Sim    |
      | Balança RDC 216 & Termometria   | Sim    |
      | Expedição Hot Box & Eventos     | Sim    |
      | Gestão Unidades & Config RBAC   | Sim    |
      | Visualizar Valores em R$        | Sim    |

  Cenário: Capacidades do perfil gerente
    Dado que estou autenticado como o perfil "gerente"
    Então as capacidades do perfil são:
      | módulo                          | acesso |
      | Dashboard Executivo             | Sim    |
      | Banco de Receitas / Fichas      | Sim    |
      | Planejador de Cardápios         | Sim    |
      | Estoque, Lotes PVPS & Kardex    | Sim    |
      | Balança RDC 216 & Termometria   | Sim    |
      | Expedição Hot Box & Eventos     | Sim    |
      | Gestão Unidades & Config RBAC   | Não    |
      | Visualizar Valores em R$        | Sim    |

  @bug-candidato @confirmar-lab
  Cenário: Capacidades do perfil nutricionista
    # DIVERGÊNCIA: src/data/permissionsData.ts libera comprasEstoque e verCustosFinanceiros
    # para a nutricionista, mas o SRS diz "Não" para Estoque e para Valores em R$.
    Dado que estou autenticado como o perfil "nutricionista"
    Então as capacidades do perfil são:
      | módulo                          | acesso  |
      | Dashboard Executivo             | Sim     |
      | Banco de Receitas / Fichas      | Sim     |
      | Planejador de Cardápios         | Sim     |
      | Estoque, Lotes PVPS & Kardex    | Não     |
      | Balança RDC 216 & Termometria   | Sim     |
      | Expedição Hot Box & Eventos     | Hot Box |
      | Gestão Unidades & Config RBAC   | Não     |
      | Visualizar Valores em R$        | Não     |

  Cenário: Capacidades do perfil cozinheiro
    Dado que estou autenticado como o perfil "cozinheiro"
    Então as capacidades do perfil são:
      | módulo                          | acesso    |
      | Dashboard Executivo             | Não       |
      | Banco de Receitas / Fichas      | POP (KDS) |
      | Planejador de Cardápios         | Fila KDS  |
      | Estoque, Lotes PVPS & Kardex    | Despensa  |
      | Balança RDC 216 & Termometria   | Sim (kg)  |
      | Expedição Hot Box & Eventos     | Não       |
      | Gestão Unidades & Config RBAC   | Não       |
      | Visualizar Valores em R$        | Não       |

  Cenário: Capacidades do perfil estoquista
    Dado que estou autenticado como o perfil "estoquista"
    Então as capacidades do perfil são:
      | módulo                          | acesso |
      | Dashboard Executivo             | Não    |
      | Banco de Receitas / Fichas      | Não    |
      | Planejador de Cardápios         | Não    |
      | Estoque, Lotes PVPS & Kardex    | Sim    |
      | Balança RDC 216 & Termometria   | Sim    |
      | Expedição Hot Box & Eventos     | Não    |
      | Gestão Unidades & Config RBAC   | Não    |
      | Visualizar Valores em R$        | Não    |

  Cenário: Capacidades do perfil financeiro
    Dado que estou autenticado como o perfil "financeiro"
    Então as capacidades do perfil são:
      | módulo                          | acesso  |
      | Dashboard Executivo             | Sim     |
      | Banco de Receitas / Fichas      | Leitura |
      | Planejador de Cardápios         | Leitura |
      | Estoque, Lotes PVPS & Kardex    | Custos  |
      | Balança RDC 216 & Termometria   | Sim     |
      | Expedição Hot Box & Eventos     | Eventos |
      | Gestão Unidades & Config RBAC   | Não     |
      | Visualizar Valores em R$        | Sim     |

  Cenário: Capacidades do perfil atendente
    Dado que estou autenticado como o perfil "atendente"
    Então as capacidades do perfil são:
      | módulo                          | acesso   |
      | Dashboard Executivo             | Não      |
      | Banco de Receitas / Fichas      | Não      |
      | Planejador de Cardápios         | Fila KDS |
      | Estoque, Lotes PVPS & Kardex    | Não      |
      | Balança RDC 216 & Termometria   | Sim (kg) |
      | Expedição Hot Box & Eventos     | Não      |
      | Gestão Unidades & Config RBAC   | Não      |
      | Visualizar Valores em R$        | Não      |

  # ---------- Somente leitura ----------

  @negativo
  Cenário: Financeiro consulta o Planejador de Cardápios, mas não edita
    Dado que estou autenticado no Backoffice como "financeiro"
    Quando abro o Planejador de Cardápios
    Então consigo visualizar o cardápio
    Mas não vejo as ações de adicionar, editar ou remover pratos

  @negativo @bug-candidato @confirmar-lab
  Cenário: Financeiro (somente leitura) não consegue alterar a trava de auditoria
    # O botão "Auditoria: Liberada/Bloqueada" não está condicionado a canEditMenu em MenuPlanningView.
    Dado que estou autenticado no Backoffice como "financeiro"
    E abri o Planejador de Cardápios
    Quando clico em "Auditoria: Liberada"
    Então o estado da trava não muda

  # ---------- Visibilidade financeira (canViewFinancials) ----------

  @financeiro @smoke
  Esquema do Cenário: Perfil com canViewFinancials vê valores em R$
    Dado que estou autenticado como "<perfil>"
    Quando abro uma tela que exibe custos
    Então valores em "R$" são exibidos

    Exemplos:
      | perfil     |
      | admin      |
      | gerente    |
      | financeiro |

  @financeiro @negativo @bug-candidato @confirmar-lab
  Esquema do Cenário: Perfil sem canViewFinancials não vê valores em R$
    # A nutricionista é o caso crítico: o código define verCustosFinanceiros = true para ela.
    Dado que estou autenticado como "<perfil>"
    Quando navego pelas telas disponíveis ao meu perfil
    Então nenhum valor em "R$" aparece no DOM

    Exemplos:
      | perfil        |
      | nutricionista |
      | estoquista    |
      | cozinheiro    |
      | atendente     |

  # ---------- Isolamento do chão de fábrica (BDD 02 oficial) ----------

  @kds @smoke @negativo
  Cenário: Cozinheiro não vê R$ nem margem no POP nem na Balança (incluindo Modo Cubas GN)
    Dado que entrei no KDS pelo PIN "8100" (cozinheiro Chef Antônio Silva)
    Quando abro o POP de uma receita
    E lanço uma perda na Balança ATM
    E lanço uma perda na Balança ATM pelo Modo Cubas GN
    Então nenhum valor em "R$" nem margem aparece em nenhuma dessas telas
    E a Balança exibe "~N refeições perdidas" no lugar do valor monetário

  @kds @negativo
  Cenário: Atendente não vê R$ na Balança de devolução e resto
    Dado que entrei no KDS pelo PIN "8200" (atendente Larissa Gomes)
    Quando lanço uma devolução ou resto na Balança ATM
    Então nenhum valor em "R$" aparece na tela
    E a Balança exibe "~N refeições perdidas" no lugar do valor monetário

  @kds @negativo @confirmar-lab
  Esquema do Cenário: Perfis operacionais não têm caminho para o Backoffice
    Dado que estou autenticado como "<perfil>"
    Quando procuro uma forma de abrir o Backoffice
    Então não existe botão nem atalho para o Backoffice
    E o terminal permanece no KDS

    Exemplos:
      | perfil     |
      | cozinheiro |
      | atendente  |

  # ---------- Itens de menu por perfil ----------

  @negativo @confirmar-lab
  Esquema do Cenário: O menu lateral não exibe módulos sem permissão
    Dado que estou autenticado como "<perfil>"
    Quando observo o menu lateral do Backoffice
    Então não vejo o módulo "<módulo>"

    Exemplos:
      | perfil        | módulo                        |
      | gerente       | Gestão Unidades & Config RBAC |
      | nutricionista | Estoque, Lotes PVPS & Kardex  |
      | estoquista    | Planejador de Cardápios       |
      | estoquista    | Dashboard Executivo           |
      | financeiro    | Gestão Unidades & Config RBAC |

# language: pt
# Fontes: SRS v5.0 (seções 1, 2 e 4, BDD 01 oficial), portal APONTI (operadores do Lab).
# @confirmar-lab = resultado esperado inferido do SRS; validar no Lab antes de automatizar.
# O Lab é compartilhado: restaurar qualquer valor alterado durante os testes.

@backoffice @administrativo
Funcionalidade: Dashboard executivo, unidades e configurações do Backoffice
  Como supervisor no Backoffice (Light-First)
  Quero acompanhar alertas e administrar unidades e marca da operadora
  Para ter visão executiva da operação da Bondegusto

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"

  # ---------- Dashboard Executivo (BDD 01 oficial) ----------

  @smoke
  Cenário: Drawer de alertas mostra apenas insumos no estoque mínimo ou abaixo
    Dado que estou autenticado como "gerente" na unidade "IND-01 Fábrica Alpha"
    Quando acesso o Dashboard Executivo e abro o Drawer de alertas imediatos
    Então visualizo apenas insumos com estoque abaixo ou igual ao mínimo na unidade selecionada

  @limite
  Esquema do Cenário: Insumo entra no alerta conforme o saldo em relação ao mínimo
    Dado que estou autenticado como "gerente" na unidade "IND-01 Fábrica Alpha"
    E existe um insumo com estoque mínimo de 10
    E o saldo atual desse insumo é <saldo>
    Quando abro o Drawer de alertas imediatos
    Então o insumo <resultado>

    Exemplos:
      | saldo | resultado                | observação                      |
      | 9     | aparece no alerta        | abaixo do mínimo                |
      | 10    | aparece no alerta        | igual ao mínimo gera status baixo |
      | 11    | não aparece no alerta    | acima do mínimo                 |

  @negativo
  Esquema do Cenário: Perfil sem acesso ao Dashboard Executivo não o encontra
    Dado que estou autenticado como "<perfil>"
    Quando procuro o Dashboard Executivo
    Então o Dashboard Executivo não está disponível

    Exemplos:
      | perfil     |
      | estoquista |
      | cozinheiro |
      | atendente  |

  # ---------- Unidades ----------

  @confirmar-lab
  Esquema do Cenário: Unidade padrão do operador ao entrar no Backoffice
    Quando entro no Backoffice como "<perfil>"
    Então a unidade exibida é "<unidade>"

    Exemplos:
      | perfil        | unidade                     |
      | gerente       | IND-01 Fábrica Alpha        |
      | nutricionista | HOSP-02 Hospital São Lucas  |

  @admin @confirmar-lab
  Esquema do Cenário: Admin visualiza as unidades piloto da Bondegusto
    Dado que estou autenticado no Backoffice como "admin"
    Quando abro a Gestão de Unidades
    Então vejo a unidade "<código>" do tipo "<tipo>" com <pax> PAX por dia e contrato de "<preço>" por PAX

    Exemplos:
      | código  | tipo           | pax | preço    |
      | IND-01  | Industrial     | 550 | R$ 14,50 |
      | HOSP-02 | Hospitalar     | 320 | R$ 18,90 |
      | ESC-03  | Escolar / PNAE | 420 | R$ 12,80 |

  @negativo @admin
  Cenário: Gerente não tem acesso à gestão multiunidades
    Dado que estou autenticado no Backoffice como "gerente"
    Quando procuro a Gestão de Unidades e a Config RBAC
    Então a opção não está disponível ou o acesso é negado

  # ---------- Marca da operadora (White-Label) ----------

  @admin @white-label @confirmar-lab
  Cenário: Admin personaliza a marca da operadora
    Dado que estou autenticado no Backoffice como "admin"
    Quando altero o nome fantasia ou a cor primária nas configurações da operadora
    Então o Backoffice passa a exibir a marca atualizada
    # Restaurar o nome e a cor originais ao final do teste

# language: pt
# Fontes: SRS v5.0 (RF-005, RF-006, RF-007, seção 2), Fluxograma 3 (menuMath.ts).
# Faixas do SRS:
#   Margem: > 55% Verde | 30% a 55% Âmbar | < 30% Vermelho
#   CMV:    <= 32% Verde | 32,1% a 36% Âmbar | > 36% Vermelho
# Lacuna do SRS: a faixa entre 32,0% e 32,1% (ex.: 32,05%) não está definida; o código usa <= 32 e <= 36.
# @confirmar-lab = resultado esperado inferido do SRS; validar no Lab antes de automatizar.

@backoffice @cardapio
Funcionalidade: Planejador semanal de cardápios, CMV, margem e trava de auditoria
  Como supervisor no Backoffice (Light-First)
  Quero planejar o cardápio por unidade e acompanhar custo e margem
  Para decidir com base nos semáforos de CMV e de margem

  Contexto:
    Dado que o ambiente Lab está disponível em "https://lab.gastrocore.cesic.com.br"
    E estou autenticado no Backoffice como "nutricionista"
    E a unidade "HOSP-02 Hospital São Lucas" está selecionada

  # ---------- Grade semanal ----------

  @smoke
  Cenário: Montar a grade semanal com prato e PAX por turno
    Quando adiciono um prato à grade semanal em um turno com 320 PAX planejados
    Então o prato aparece na grade com 320 PAX
    E o plano fica salvo para a unidade, a data e o turno

  # ---------- Deduplicação (calculateDayCost) ----------

  @limite
  Cenário: Receita repetida entre slots do dia é contada uma única vez
    Dado que a mesma receita foi planejada em dois slots do mesmo dia
    Quando consulto o custo do dia
    Então o custo dessa receita é contado uma única vez

  Cenário: Receitas diferentes no mesmo dia somam seus custos
    Dado que duas receitas diferentes foram planejadas no mesmo dia
    Quando consulto o custo do dia
    Então o custo do dia é a soma dos custos das duas receitas

  # ---------- Semáforo de CMV (getCmvColor) ----------

  @semaforo @limite
  Esquema do Cenário: Semáforo de CMV por faixa
    Dado que o CMV calculado de um cardápio é <cmv>%
    Quando visualizo o indicador de CMV
    Então a cor exibida é "<cor>"

    Exemplos:
      | cmv  | cor      | observação                          |
      | 20,0 | Verde    | bem abaixo da meta                  |
      | 32,0 | Verde    | limite superior do verde (<= 32%)   |
      | 32,1 | Âmbar    | primeiro valor acima de 32%         |
      | 36,0 | Âmbar    | limite superior do âmbar (<= 36%)   |
      | 36,1 | Vermelho | primeiro valor acima de 36%         |
      | 50,0 | Vermelho | bem acima da meta                   |

  # ---------- Semáforo de margem (alinhar com o Integrante 5, dono de getMarginColor) ----------

  @semaforo @limite
  Esquema do Cenário: Semáforo de margem por faixa
    Dado que a margem calculada de um cardápio é <margem>%
    Quando visualizo o indicador de margem
    Então a cor exibida é "<cor>"

    Exemplos:
      | margem | cor      | observação                         |
      | 80,0   | Verde    | bem acima de 55%                   |
      | 55,1   | Verde    | primeiro valor acima de 55%        |
      | 55,0   | Âmbar    | 55% ainda é âmbar (faixa 30 a 55)  |
      | 42,0   | Âmbar    | meio da faixa                      |
      | 30,0   | Âmbar    | 30% ainda é âmbar                  |
      | 29,9   | Vermelho | primeiro valor abaixo de 30%       |
      | 0,0    | Vermelho | margem nula                        |

  # ---------- Trava de auditoria ----------

  @auditoria @negativo @confirmar-lab
  Cenário: Trava de auditoria impede alterações após o fechamento
    Dado que o cardápio do dia foi fechado com a trava de auditoria ativada (auditLockEnabled)
    Quando tento editar um prato desse cardápio
    Então a edição é bloqueada
    E o cardápio exibe o estado "Auditoria: Bloqueada"

  @auditoria
  Cenário: Sem a trava de auditoria o cardápio continua editável
    Dado que o cardápio do dia não tem a trava de auditoria ativada
    Quando edito um prato desse cardápio
    Então a alteração é salva

  # ---------- Explosão de compras ----------

  @compras @confirmar-lab
  Cenário: Explosão de compras considera PAX, per capita e fator de correção
    Dado um ingrediente com per capita de 0,100 kg e fator de correção 1,25
    E um cardápio planejado para 320 PAX na unidade selecionada
    Quando consulto a explosão de compras
    Então a quantidade a comprar do ingrediente é 40 kg
    # Cálculo: 320 PAX x 0,100 kg x 1,25 = 40 kg

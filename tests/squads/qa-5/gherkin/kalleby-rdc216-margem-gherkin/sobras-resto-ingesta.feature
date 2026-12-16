# language: pt
# Fontes: ANVISA RDC 216, WasteScaleStation.tsx, stockRules.ts (calculateGastronormWeight), kioskUtils.ts (estimateMealsLost) e telas KDS / Auditoria de Perdas.
# Regras aplicadas:
#   Categorias: pre_preparo ("Pré-Preparo"), sobra_limpa ("Sobra Limpa"), resto_ingesto ("Resto Ingesto").
#   Modos de pesagem: Modo Cubas (GN) [qtd cubas * peso por cuba] e Peso Direto (kg).
#   RBAC financeiro: no KDS operacional sem permissão financeira ("ZERO R$"), não exibe valores em R$; na Auditoria de Perdas com permissão financeira, exibe prejuízo em R$ e Pareto de ofensores.
#   Alerta de desperdício: monitora limite operacional de 35 g/PAX e bloqueia registro quando peso <= 0.

@rdc216 @desperdicio @rbac
Funcionalidade: Registro de sobras, resto-ingesta, controle de peso e visibilidade financeira
  Como operador de cozinha ou analista de perdas e margem
  Quero registrar desperdícios por categoria e modo de pesagem respeitando regras de validação e permissão financeira
  Para controlar perdas sanitárias e operacionais sem expor dados financeiros indevidos no chão de fábrica

  @smoke
  Cenário: Registrar sobra limpa pelo Modo Cubas (GN) no KDS
    Dado que estou na "Balança Desperdício" do KDS com perfil operacional sem permissão financeira
    E seleciono o tipo de perda "Sobra Limpa", prato "Strogonoff de Frango com Champignon", grupo alimentar "Aves" e motivo "Excesso de produção"
    Quando escolho "Modo Cubas (GN)" com "2" cubas de "3 kg" e clico em "Registrar Pesagem"
    Então o peso total calculado deve ser "6,0 kg"
    E a estimativa exibida deve indicar "~15 refeições perdidas"
    E nenhum valor em "R$" deve ser exibido na estação operacional do KDS
    E o lançamento deve ficar disponível para a "Auditoria de Perdas & RDC 216"

  Cenário: Registrar resto ingesto por Peso Direto (kg)
    Dado que estou na "Balança Desperdício" do KDS
    E seleciono o tipo de perda "Resto Ingesto" e um grupo alimentar válido
    Quando informo o peso direto em quilogramas e clico em "Registrar Pesagem"
    Então o sistema deve registrar a perda como "Resto Ingesto" com o peso informado
    E atualizar a estimativa de refeições perdidas

  Cenário: Registrar aparas de pré-preparo com item avulso
    Dado que estou na "Balança Desperdício" do KDS
    E seleciono o tipo de perda "Pré-Preparo" e a opção "Outro item avulso..."
    Quando preencho o nome do alimento, seleciono o motivo e o peso válido e clico em "Registrar Pesagem"
    Então o sistema deve gravar o registro na categoria "Pré-Preparo" com o nome avulso informado

  @validacao @negativo
  Cenário: Impedir registro de desperdício quando o peso é zero ou inválido
    Dado que estou na "Balança Desperdício" do KDS no modo "Peso Direto (kg)"
    Quando o peso na balança é "0 kg"
    Então o botão "Registrar Pesagem" deve permanecer desabilitado
    E nenhum registro de desperdício deve ser adicionado

  @rbac @financeiro
  Cenário: Exibir impacto financeiro em reais na Auditoria de Perdas para perfil financeiro
    Dado que estou autenticado com perfil financeiro ("QA: Financeiro" / "Financeiro")
    Quando acesso "Auditoria de Perdas & RDC 216"
    Então o sistema deve exibir o card "PREJUÍZO FINANCEIRO ESTIMADO" em "R$" e estimativa de refeições
    E listar o "Top 5 Ofensores (Pareto de Desperdício)" com valores em "R$"

  @limite @alerta
  Cenário: Sinalizar alerta quando o desperdício ultrapassa 35 g por PAX
    Dado que uma unidade possui volume de desperdício que excede "35 g/PAX" no período avaliado
    Quando o indicador de desperdício por PAX é avaliado na gestão de perdas e margem
    Então o sistema deve sinalizar o alerta de desperdício acima do limite de "35 g/PAX"
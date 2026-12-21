# language: pt
Funcionalidade: Contratos e Integração da API PostgREST — Módulo v0.4.0 (5 Tabelas Restantes)
  Como Engenheiro de QA do Squad QA-4
  Quero validar os contratos JSON e a integração relacional das 5 tabelas finais da v0.4.0
  Para garantir que os módulos de Kardex, KDS, Heartbeat, Açougue e Requisições D-1 operem sem quebras de schema

  Contexto:
    Dado que a API PostgREST do ambiente HML/Lab está configurada com credenciais válidas
    E o cabeçalho "Prefer" está definido como "count=exact"

  @contrato-api @v040 @qa-4
  Esquema do Cenário: Validar contrato HTTP, headers e projeção de colunas das 5 tabelas restantes
    Quando envio uma requisição GET para "/rest/v1/<tabela>" selecionando todas as "<colunas>" previstas no schema v0.4.0
    Então o status HTTP da resposta deve ser 200 ou 206
    E o cabeçalho "content-type" deve conter "application/json"
    E o cabeçalho "content-range" deve retornar a contagem exata de registros
    E o corpo da resposta deve ser uma lista JSON válida com as propriedades esperadas

    Exemplos:
      | tabela                  | colunas                                                                                                                                                                                                                                   |
      | stock_movements         | id,ingredient_id,ingredient_name,batch_id,lot_number,brand,type,quantity,unit,unit_cost,total_cost,previous_stock,new_stock,reason,document_number,timestamp,user_name,created_at                                                         |
      | kds_dish_status         | id,unit_id,date_str,shift,recipe_id,status,started_at,completed_at,updated_at                                                                                                                                                             |
      | system_heartbeat        | id,environment,last_ping_at,source                                                                                                                                                                                                        |
      | protein_processing_logs | id,unit_id,unit_name,date_str,month_ref,category,ingredient_id,item_name,supplier,lot_number,gross_weight_kg,thawed_weight_kg,trim_loss_kg,reject_loss_kg,net_weight_kg,total_loss_kg,loss_percent,actual_correction_factor,max_allowed_loss_percent,status,operator_name,notes,created_at |
      | stock_requisitions      | id,code,kind,status,source_unit_id,source_unit_name,target_unit_id,target_unit_name,target_date_str,menu_plan_id,requested_by,approved_by,separated_at,returned_at,notes,items,total_estimated_cost,created_at                          |

  @integracao-api @relacionamento @qa-4
  Cenário: Validar integração de chave estrangeira (embed PostgREST) com kitchen_units
    Quando consulto "kds_dish_status" e "stock_requisitions" embutindo o relacionamento com "kitchen_units"
    Então a API deve resolver o join relacional com status 200 sem erro de foreign key

  @integracao-api @regras-dominio @qa-4
  Cenário: Validar integridade de tipos e domínios (CHECK constraints) nos registros retornados
    Quando consulto os registros existentes nas 5 tabelas da v0.4.0
    Então os campos numéricos de peso, estoque e custo devem ser numéricos válidos
    E os campos de status e categoria devem respeitar os valores permitidos no schema.sql

  @integracao-api @suite-completa @qa-4
  Cenário: Validar disponibilidade integrada de todas as 15 tabelas do GastroCore v0.4.0 e bloqueio de token inválido
    Quando verifico a disponibilidade simultânea dos 15 endpoints REST do sistema
    Então todas as 15 tabelas devem responder com sucesso
    E uma requisição com token inválido deve ser rejeitada pela API

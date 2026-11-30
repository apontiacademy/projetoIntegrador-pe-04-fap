# language: pt
Funcionalidade: Registrar perdas na balança e auditar perdas e expedição
  Contexto:
    Dado que o sistema roda na cópia de teste (ambiente Lab local)
    E que Larissa Gomes opera o terminal da cozinha com o PIN 8200
    E que Helena Tavares acessa o Backoffice como Diretora Geral, com visão de todas as unidades

  Cenário: P1 - Registrar a pesagem de um prato pelo peso direto
    Dado que Larissa abre a aba "Balança Desperdício"
    Quando escolhe um prato do grupo "Cardápio de Hoje"
    E escolhe a categoria "Sobra Limpa" e o motivo "Excesso de produção"
    E informa 3,5 kg em "Peso Direto (kg)"
    E clica em "Registrar Pesagem"
    Então a pesagem é gravada com o prato, o motivo, 3,5 kg e o responsável "Larissa Gomes"

  Cenário: P2 - Calcular o peso pelas cubas
    Dado que Larissa está na aba "Balança Desperdício" no "Modo Cubas (GN)"
    Quando informa 3 cubas com peso médio de 4,5 kg cada
    Então o "Peso Total Calculado por Cubas" mostra 13,5 kg

  Cenário: A1 - Encontrar a pesagem na Auditoria de Perdas
    Dado que Larissa registrou 3,5 kg do prato pelo motivo "Excesso de produção"
    Quando Helena abre "Auditoria de Perdas"
    Então vê o registro com o mesmo prato e 3,5 kg
    E a linha informa a unidade, o motivo "Excesso de produção" e "(por Larissa Gomes)"

  Cenário: A2 - Somar a pesagem ao total do período
    Dado que o cartão "Desperdício no Período" mostrava um total antes do registro de Larissa
    Quando Helena consulta novamente "Auditoria de Perdas" no mesmo período
    Então o total aumentou 3,5 kg
    E a quantidade de registros aumentou em 1

  Cenário: H1 - Conferir uma rota em trânsito
    Quando Helena abre "Expedição Hot Box"
    Então vê a rota "Obra Rodoviária CCR - Km 42" com o status "Em Trânsito"
    E a rota informa a placa "BRA-9J12 (Van Isotérmica)" e o motorista "Antônio Ferreira"
    E a rota informa saída às 11:35, 95 PAX em 4 caixas e temperatura de saída de 76 °C

  Cenário: H2 - Confirmar um recebimento dentro da temperatura
    Dado que a rota "Obra Rodoviária CCR - Km 42" está "Em Trânsito"
    Quando Helena clica em "Aferir Temperatura de Recebimento"
    E informa 68 °C e clica em "Confirmar Recebimento"
    Então a rota passa para o status "Entregue Conforme" com chegada a 68 °C

  Cenário: H3 - Recusar um recebimento abaixo de 60 °C
    Dado que a rota "Obra Rodoviária CCR - Km 42" está "Em Trânsito"
    Quando Helena registra o recebimento a 58 °C
    Então a rota passa para o status "Não Conforme"
    E o cartão "Desvios Sanitários" aumenta em 1

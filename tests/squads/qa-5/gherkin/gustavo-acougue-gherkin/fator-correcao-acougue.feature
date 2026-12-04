
# language: pt

@acougue @fator-correcao
Funcionalidade: Controle de peso e fator de correção no açougue
  Como responsável pelo controle de insumos
  Quero acompanhar o peso bruto, peso líquido e as perdas
  Para calcular corretamente o fator de correção das carnes.

  Contexto:
    Dado que estou analisando uma ficha técnica do GastroCore
    E o sistema utiliza a fórmula FC = PB / PL
    E PB representa o peso bruto
    E PL representa o peso líquido

  @frango
  Cenário: Calcular o fator de correção do peito de frango
    Dado que o peso bruto é 22 kg
    E o peso líquido é 19 kg
    Quando o sistema calcular o fator de correção
    Então o resultado matemático deverá ser aproximadamente 1,1579

  @frango
  Cenário: Calcular a perda do peito de frango
    Dado que o peso bruto é 22 kg
    E o peso líquido é 19 kg
    Quando o sistema calcular a perda
    Então a perda deverá ser de 3 kg

  @frango
  Cenário: Calcular o percentual de perda do peito de frango
    Dado que o peso bruto é 22 kg
    E o peso líquido é 19 kg
    Quando o sistema calcular o percentual de perda
    Então o resultado deverá ser aproximadamente 13,64%

  @alcatra
  Cenário: Calcular o fator de correção da alcatra bovina
    Dado que o peso bruto é 17,50 kg
    E o peso líquido é 14 kg
    Quando o sistema calcular o fator de correção
    Então o resultado deverá ser 1,25

  @alcatra
  Cenário: Calcular a perda da alcatra bovina
    Dado que o peso bruto é 17,50 kg
    E o peso líquido é 14 kg
    Quando o sistema calcular a perda
    Então a perda deverá ser de 3,50 kg

  @alcatra
  Cenário: Calcular o percentual de perda da alcatra
    Dado que o peso bruto é 17,50 kg
    E o peso líquido é 14 kg
    Quando o sistema calcular o percentual de perda
    Então o resultado deverá ser 20%

  @sem-perda
  Cenário: Calcular o fator de correção de um insumo sem perda
    Dado que o peso bruto é 6 litros
    E o peso líquido é 6 litros
    Quando o sistema calcular o fator de correção
    Então o resultado deverá ser 1

  @validacao
  Cenário: Impedir divisão por zero
    Dado que o peso bruto é 22 kg
    E o peso líquido é zero
    Quando o sistema tentar calcular o fator de correção
    Então o cálculo deverá ser impedido

  @validacao
  Cenário: Identificar peso líquido superior ao peso bruto
    Dado que o peso bruto é 10 kg
    E o peso líquido é 12 kg
    Quando o sistema validar os pesos
    Então deverá identificar uma inconsistência

  @validacao
  Cenário: Rejeitar pesos negativos
    Dado que o peso bruto é -10 kg
    E o peso líquido é 8 kg
    Quando o sistema validar os pesos
    Então deverá rejeitar os valores informados

      @estoque @pvps
  Cenário: Identificar peito de frango com lote vencido
    Dado que o peito de frango possui saldo de 420 kg
    E o lote possui validade em 12/10/2026
    Quando o sistema consultar a situação do lote
    Então o lote deverá ser identificado como vencido

  @perdas @auditoria
  Cenário: Identificar sobra limpa de Strogonoff de Frango
    Dado que foi registrada uma sobra limpa de 6,40 kg
    Quando o sistema consultar a auditoria de perdas
    Então deverá apresentar o custo estimado de R$ 185,92

  @perdas @auditoria
  Cenário: Identificar resto ingesto dos comensais
    Dado que foram registrados 14,80 kg de restos de pratos
    Quando o sistema consultar a auditoria de perdas
    Então a categoria deverá ser Resto Ingesto
    E o custo estimado deverá ser de R$ 185,00

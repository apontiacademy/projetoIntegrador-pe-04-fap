# Relatório de Mapeamento — Açougue e Fator de Correção

**Projeto:** GastroCore ERP  
**Empresa demonstrativa:** Bondegusto Refeições Coletivas  
**Sprint:** 1  
**Responsável:** Gustavo  
**Atividade:** Integrante 3 — Açougue e Fator de Correção

## 1. Objetivo

Mapear as funcionalidades do GastroCore ERP relacionadas ao açougue, controle de estoque, fichas técnicas e auditoria de perdas, analisando as informações de peso bruto, peso líquido, fator de correção e desperdício de alimentos.

O objetivo é compreender como essas informações se relacionam e identificar regras de negócio que possam ser validadas por meio de cenários Gherkin e testes unitários com Vitest.

## 2. Módulos explorados

Durante a exploração do sistema, foram identificados três módulos principais relacionados à atividade:

- Fichas Técnicas;
- Estoques e PVPS;
- Auditoria de Perdas e RDC 216.

## 3. Análise das fichas técnicas

### 3.1 Strogonoff de Frango com Champignon

**Ingrediente:** Peito de Frango Resfriado.

- Peso bruto: 22 kg.
- Peso líquido: 19 kg.
- Fator apresentado pelo sistema: 1,15.
- Perda: 3 kg.
- Percentual de perda: aproximadamente 13,64%.

**Ingrediente:** Creme de Leite Fresco UHT.

- Peso bruto: 6 litros.
- Peso líquido: 6 litros.
- Fator apresentado: 1,00.
- Perda: 0 litro.

**Informações da preparação:**
- Rendimento: 100 porções de 180 g.
- Tempo de cocção: 45 minutos.
- Fator de cocção apresentado: 0,85.

**Observação:** O cálculo de 22 ÷ 19 resulta em aproximadamente 1,1579. É necessário verificar se o sistema utiliza arredondamento ou truncamento para apresentar o fator como 1,15.

### 3.2 Alcatra ao Molho Madeira e Champignon

**Ingrediente:** Alcatra Bovina Especial.

- Peso bruto: 17,50 kg.
- Peso líquido: 14 kg.
- Fator apresentado: 1,25.
- Perda: 3,50 kg.
- Percentual de perda: 20%.

**Informações da preparação:**
- Rendimento: 80 porções de 160 g.
- Tempo de cocção: 60 minutos.
- Fator de cocção apresentado: 0,78.

**Observação:** O fator apresentado está de acordo com o cálculo de 17,50 ÷ 14 = 1,25.

## 4. Mapeamento de Estoques e PVPS

O módulo Estoques e PVPS apresenta funcionalidades para acompanhamento dos insumos, lotes, validade e movimentações de estoque.

### 4.1 Indicadores identificados

- 30 itens cadastrados.
- 6 itens abaixo do estoque mínimo.
- 11 lotes vencidos.
- Nenhum lote na categoria vencendo.
- Patrimônio em estoque: R$ 97.606,10.
- 5 movimentações registradas no Kardex.

### 4.2 Funcionalidades identificadas

- Controle de estoque por unidade.
- Consulta de insumos e fornecedores.
- Identificação de lotes e datas de validade.
- Controle PVPS (Primeiro que Vence, Primeiro que Sai).
- Consulta de saldo atual e estoque mínimo.
- Consulta de custo médio ponderado.
- Identificação de itens com estoque baixo.
- Identificação de lotes vencidos.
- Consulta de movimentações pelo Kardex.
- Busca e filtros por situação do estoque.

### 4.3 Insumos relacionados ao açougue

**Peito de Frango Resfriado**
- Lote: L-89410.
- Local: Câmara Fria 01 (Aves).
- Saldo atual: 420 kg.
- Estoque mínimo: 150 kg.
- Custo médio: R$ 19,80/kg.
- Situação: Lote vencido.

**Alcatra Bovina Especial**
- Lote: L-89301.
- Local: Câmara Fria 02 (Carnes Vermelhas).
- Saldo atual: 180 kg.
- Estoque mínimo: 100 kg.
- Custo médio: R$ 38,50/kg.
- Situação: Lote vencido.

**Costelinha Suína Resfriada**
- Lote: L-SUIN-441.
- Local: Câmara Fria 02 (Carnes Suínas).
- Saldo atual: 140 kg.
- Estoque mínimo: 80 kg.
- Custo médio: R$ 26,50/kg.
- Situação: Lote vencido.

**Observação:** Os três insumos apresentam saldo acima do estoque mínimo, mas estão identificados como lotes vencidos. Isso demonstra que o controle de quantidade e o controle de validade são informações distintas.

## 5. Mapeamento da Auditoria de Perdas e RDC 216

O módulo de Auditoria de Perdas permite acompanhar o desperdício de alimentos, identificar etapas críticas e consultar os registros de descarte.

### 5.1 Indicadores apresentados

- Desperdício no período: 51,9 kg.
- Quantidade de registros: 7.
- Etapa com maior volume de descarte: Resto Ingesto.
- Volume de Resto Ingesto: 36,5 kg.
- Prejuízo financeiro estimado: R$ 822,58.
- Equivalência informada pelo sistema: aproximadamente 130 refeições.

### 5.2 Top 5 ofensores de desperdício

1. Restos de Pratos dos Comensais (Lixeira Balança): 14,8 kg — R$ 185,00.
2. Restos de Pratos dos Comensais (Buffet Livre Saladas): 12,4 kg — R$ 121,52.
3. Strogonoff de Frango (Cuba Térmica #2): 6,4 kg — R$ 185,92.
4. Costelinha Suína ao Barbecue (Cuba Térmica #3): 5,8 kg — R$ 216,34.
5. Dietas Hipossódicas Não Consumidas (Leitos Ala Cirúrgica): 4,8 kg — R$ 69,60.

### 5.3 Registros de perdas identificados

**Registro 1 — Strogonoff de Frango**
- Categoria: Sobra Limpa.
- Quantidade: 6,40 kg.
- Custo estimado: R$ 185,92.
- Motivo: Superestimação de presença no turno da manhã.

**Registro 2 — Restos de Pratos dos Comensais**
- Categoria: Resto Ingesto.
- Quantidade: 14,80 kg.
- Custo estimado: R$ 185,00.
- Motivo: Reclamações sobre a textura do feijão, aumentando a devolução.

**Registro 3 — Purê de Cenoura Aveludado**
- Categoria: Sobra Limpa.
- Quantidade: 3,20 kg.
- Custo estimado: R$ 20,80.
- Motivo: Alta precoce de pacientes da unidade hospitalar.

**Registro 4 — Restos de Pratos dos Alunos**
- Categoria: Resto Ingesto.
- Quantidade: 4,50 kg.
- Custo estimado: R$ 23,40.
- Motivo: Rejeição infantil ao corte das folhas verdes.

**Registro 5 — Costelinha Suína ao Barbecue**
- Categoria: Sobra Limpa.
- Quantidade: 5,80 kg.
- Custo estimado: R$ 216,34.
- Motivo: Encerramento antecipado do expediente devido a feriado municipal.

**Registro 6 — Restos de Pratos dos Comensais (Buffet Livre Saladas)**
- Categoria: Resto Ingesto.
- Quantidade: 12,40 kg.
- Custo estimado: R$ 121,52.
- Motivo: Excesso de molho vinagrete e folhas cruas nos pratos.

**Registro 7 — Dietas Hipossódicas Não Consumidas**
- Categoria: Resto Ingesto.
- Quantidade: 4,80 kg.
- Custo estimado: R$ 69,60.
- Motivo: Pacientes entraram em protocolo de jejum pré-operatório sem aviso prévio ao lactário/SND.

### 5.4 Categorias de perdas identificadas

- Pré-preparo.
- Sobra Limpa.
- Resto Ingesto.

**Observação:** O sistema permite visualizar registros por categoria e período, além de apresentar os custos associados às perdas.

## 6. Regras matemáticas analisadas

### Fator de Correção (FC)

FC = Peso Bruto / Peso Líquido

### Perda em peso

Perda = Peso Bruto - Peso Líquido

### Percentual de perda

Percentual de Perda = (Perda / Peso Bruto) × 100

Essas fórmulas permitem avaliar o aproveitamento dos ingredientes e quantificar as perdas durante o preparo.

O fator de cocção (FCoc) apresentado nas fichas técnicas é uma informação diferente do fator de correção (FC), portanto, os dois não devem ser confundidos.

## 7. Pontos que precisam ser validados

Durante o mapeamento, foram identificados pontos que precisam de validação das regras de negócio:

- Comportamento do cálculo quando o peso líquido é igual a zero.
- Tratamento de pesos negativos.
- Validação quando o peso líquido é superior ao peso bruto.
- Padronização das unidades de medida.
- Precisão decimal e arredondamento do fator de correção.
- Relação entre os dados das fichas técnicas e os saldos do estoque.
- Tratamento de insumos com lotes vencidos.
- Relação entre as perdas registradas e os custos dos ingredientes.

Esses pontos deverão ser confrontados com as regras oficiais da versão 0.4.0 do projeto antes de serem considerados comportamentos obrigatórios do sistema.

## 8. Conclusão

A exploração dos módulos permitiu identificar funcionalidades importantes para o controle de insumos, aproveitamento de alimentos e acompanhamento de desperdícios no GastroCore ERP.

As fichas técnicas apresentam informações de peso bruto, peso líquido, fator de correção e rendimento das preparações. O módulo de Estoques e PVPS permite acompanhar saldos, lotes, validade e custos dos ingredientes. Já a Auditoria de Perdas apresenta registros de desperdício, categorias, quantidades e prejuízos financeiros estimados.

Essas informações servirão de base para a elaboração dos cenários Gherkin e para o desenvolvimento de testes unitários com Vitest, com foco nas regras matemáticas do Fator de Correção.

**Responsável:** Gustavo — Integrante 3 (Açougue e Fator de Correção).

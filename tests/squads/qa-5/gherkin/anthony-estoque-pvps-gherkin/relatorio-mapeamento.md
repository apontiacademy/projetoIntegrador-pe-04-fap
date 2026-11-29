# Relatório de Mapeamento — Estoque e PVPS

**Projeto:** GastroCore ERP v0.4.0  
**Empresa demonstrativa:** Bondegusto Refeições Coletivas  
**Sprint:** 1  
**Responsável:** Anthony  
**Atividade:** Integrante 4 — Estoque e PVPS

## 1. Objetivo

Mapear o controle de estoque do GastroCore ERP, com foco em entradas de lote, saídas com baixa automática por PVPS (Primeiro que Vence, Primeiro que Sai), vencimentos e situação dos insumos.

O objetivo é entender as regras de negócio desse fluxo e transformá-las em cenários Gherkin e testes unitários com Vitest, servindo de base para os testes de API e E2E da Sprint 2.

## 2. Fontes da análise

- **Código-fonte:** regras de domínio em `src/domain/stockRules.ts` e fluxo da tela em `src/hooks/useInventory.ts` e `src/components/InventoryView.tsx`.
- **Dados de demonstração do sistema:** `src/data/mockData.ts` (insumos, lotes e validades usados nos cenários).
- **Exploração do Lab:** registro já feito no relatório do Integrante 3 (seção 4) e roteiro complementar da seção 8 deste relatório.

Os valores de Peito de Frango registrados no Lab (420 kg, mínimo de 150 kg, custo médio de R$ 19,80/kg, lote L-89410) coincidem com os dados de demonstração. Isso indica que o Lab usa a mesma base.

## 3. Telas e componentes mapeados

### 3.1 Indicadores da tela Estoques e PVPS

- **Itens & Ruptura de Estoque:** total de itens e quantidade abaixo do estoque mínimo. Ao clicar, filtra os itens com estoque baixo.
- **Vencimento PVPS (ANVISA):** soma de insumos vencendo e vencidos. Ao clicar, filtra os vencidos (ou os vencendo, se não houver vencidos).
- **Patrimônio em Estoque:** valor total do estoque pelo custo médio ponderado. **Exibido apenas para perfis com acesso financeiro.**
- **Registros Kardex:** quantidade de movimentações. Substitui o card de patrimônio para perfis **sem** acesso financeiro.

Os contadores são calculados **por insumo**, a partir do lote ativo que vence primeiro.

**Atenção:** quando existe pelo menos um insumo vencido, o card de vencimento mostra apenas a quantidade de vencidos ("N vencido(s)") e não informa quantos estão vencendo. A observação "nenhum lote vencendo" registrada no Lab pode ser efeito dessa exibição e precisa ser confirmada pelo filtro "vencendo".

### 3.2 Formulário "Nova Entrada de Lote (NF-e)"

Campos: Marca, Número do Lote, Quantidade, Custo Unit. (R$), Validade, Fornecedor e Nº Nota Fiscal.

- Número do Lote e Nº Nota Fiscal vêm pré-preenchidos (`L-` e `NF-` seguidos de 5 dígitos).
- Quantidade vem com 50 e aceita no mínimo 0,1.
- Custo Unit. vem com o custo médio atual do insumo e **só aparece para perfis com acesso financeiro**.
- Validade vem fixa em **2026-11-20** e não tem data mínima.

### 3.3 Formulário "Movimentar Estoque"

Campo "Tipo de Operação" com três opções:

| Opção | Efeito no saldo | Efeito nos lotes |
|---|---|---|
| Saída / Baixa PVPS Automática | Saldo − quantidade (mínimo 0) | Baixa pelos lotes em ordem de validade |
| Entrada / Reposição Avulsa | Saldo + quantidade | Nenhum lote é criado |
| Balanço Físico (Definir Saldo) | Saldo = quantidade informada | Nenhum lote é alterado |

Quantidade mínima de 0,1 nas três operações, inclusive no balanço (ver D7). O botão "Registrar no Kardex" grava a movimentação.

### 3.4 Kardex

Filtro por tipo de movimentação: Entradas (NF-e), Saídas / Cozinha e Ajustes / Balanço.

Cada movimentação registra: insumo, lote(s), marca(s), tipo, quantidade, custo, saldo anterior, saldo novo, motivo, documento, data/hora e operador. Na saída, o documento é `REQ-COZINHA`. Na entrada avulsa e no balanço, é `AJUSTE-INV`.

## 4. Fluxos mapeados

### 4.1 Entrada de lote

1. O lote é adicionado à lista de lotes do insumo, com situação "normal" e data de recebimento igual à data atual.
2. O saldo do insumo aumenta pela quantidade do lote.
3. O custo médio ponderado é recalculado considerando todos os lotes com saldo.
4. O Kardex registra uma "entrada" com o motivo "Entrada de Compra / NF-e (número da nota)".

**Exemplo:** Peito de Frango (420 kg a R$ 19,80/kg) recebe 100 kg a R$ 21,00/kg.

- Valor anterior: 120 × 18,50 + 300 × 20,32 = R$ 8.316,00
- Valor novo: 8.316,00 + 100 × 21,00 = R$ 10.416,00
- Custo médio: 10.416,00 ÷ 520 = **R$ 20,03/kg**

### 4.2 Saída com baixa PVPS

1. Os lotes são ordenados pela validade, do mais próximo para o mais distante.
2. Lotes sem saldo são ignorados.
3. A quantidade é consumida em cascata: esgota o primeiro lote e continua no próximo.
4. O lote que chega a zero passa para a situação "esgotado".
5. O Kardex registra todos os lotes e marcas consumidos, separados por vírgula.

**Exemplo:** Arroz Parboilizado Tipo 1, saída de 800 kg.

| Lote | Marca | Validade | Antes | Consumido | Depois |
|---|---|---|---|---|---|
| L-77120 | Camil Alimentos | 2027-02-15 | 750 kg | 750 kg | 0 kg (esgotado) |
| L-77150 | Tio João Premium | 2027-03-20 | 500 kg | 50 kg | 450 kg |

### 4.3 Vencimento

- A validade considerada é a do **lote ativo (com saldo) que vence primeiro**. Lotes esgotados não contam.
- **Vencendo:** faltam de 0 a 7 dias para o vencimento (inclusive).
- **Vencido:** a data de validade já passou.
- Itens não perecíveis (descartáveis, utensílios e equipamentos) não geram alerta de validade.

### 4.4 Situação do insumo

A situação segue uma ordem de prioridade:

| Prioridade | Situação | Condição |
|---|---|---|
| 1 | vencido | Lote ativo mais próximo já venceu |
| 2 | baixo | Saldo menor **ou igual** ao estoque mínimo |
| 3 | vencendo | Lote ativo mais próximo vence em até 7 dias |
| 4 | normal | Nenhuma das anteriores |

Como "baixo" tem prioridade sobre "vencendo", um insumo com estoque baixo e lote vencendo aparece apenas como "baixo".

As combinações "vencido e vencendo ao mesmo tempo" não ocorrem na prática: vencendo exige 0 dias ou mais, e vencido exige menos de 0 dias.

Isso explica a observação do relatório do Integrante 3: Peito de Frango, Alcatra e Costelinha estão acima do mínimo, mas aparecem como "vencido", porque o vencimento tem prioridade.

## 5. Massa de dados utilizada

### Peito de Frango Resfriado

- Saldo: 420 kg. Estoque mínimo: 150 kg. Custo médio: R$ 19,80/kg.

| Lote | Marca | Saldo | Custo | Validade |
|---|---|---|---|---|
| L-89410 | Natto Alimentos | 120 kg | R$ 18,50 | 2026-10-12 |
| L-89412 | Aurora Alimentos | 300 kg | R$ 20,32 | 2026-10-18 |

Os dois lotes estão vencidos em 27/11/2026. O insumo é usado nos cenários de lote vencido (D1) e de movimentações manuais (D5 e D7).

### Arroz Parboilizado Tipo 1

- Saldo: 1.250 kg. Estoque mínimo: 400 kg. Custo médio: R$ 5,60/kg.

| Lote | Marca | Saldo | Custo | Validade |
|---|---|---|---|---|
| L-77120 | Camil Alimentos | 750 kg | R$ 5,40 | 2027-02-15 |
| L-77150 | Tio João Premium | 500 kg | R$ 5,90 | 2027-03-20 |

Os lotes estão dentro da validade. O insumo é usado nos cenários de PVPS e de estoque mínimo, sem interferência de vencimento.

## 6. Regras de negócio identificadas no código

| Regra | Função | Arquivo |
|---|---|---|
| Baixa PVPS em cascata | `consumeStockPVPS` | `src/domain/stockRules.ts` |
| Vencendo: 0 a 7 dias | `isExpiringSoon` | `src/domain/stockRules.ts` |
| Vencido: menos de 0 dias | `isExpired` | `src/domain/stockRules.ts` |
| Dias até o vencimento | `calculateExpirationDiffDays` | `src/domain/stockRules.ts` |
| Estoque baixo: saldo ≤ mínimo | `isStockBelowSafetyLevel` | `src/domain/stockRules.ts` |
| Prioridade da situação | `determineStockStatus` | `src/domain/stockRules.ts` |
| Custo médio ponderado | `calculateWeightedAverageCost` | `src/domain/stockRules.ts` |
| Situação calculada a partir dos lotes | `enrichIngredientsWithStockRules` | `src/domain/stockRules.ts` |

### Comportamentos de borda da baixa PVPS

- **Pedido maior que o saldo:** não gera erro. Consome tudo o que existe e informa a quantidade faltante.
- **Quantidade zero ou negativa:** nada é baixado. A tela já bloqueia valores menores que 0,1.
- **Lotes com a mesma validade:** mantém a ordem de cadastro. A data de recebimento não é usada como desempate.
- **Lote vencido:** é consumido normalmente e, por ter a validade mais antiga, sai primeiro.
- A lista de lotes retornada vem ordenada por validade, e não na ordem original.
- A lista original de lotes não é alterada.

## 7. Pontos que precisam ser validados

| ID | Ponto | Tipo | Cenário |
|---|---|---|---|
| D1 | A baixa PVPS consome lotes vencidos, embora a regra de situação descreva "vencido" como "bloqueio de uso imediato" (RDC 216). O lote vencido deveria ser bloqueado na saída? | Dúvida | `@D1` |
| D2 | No empate de validade vale a ordem de cadastro. Deveria sair primeiro o lote recebido antes? | Dúvida | `@D2` |
| D3 | A validade padrão do formulário de entrada é fixa (2026-11-20), já está vencida e o campo não tem data mínima. A entrada de lote vencido deveria ser bloqueada ou alertada? | Dúvida | `@D3` |
| D4 | Na saída maior que o saldo, o Kardex registra a quantidade pedida (ex.: 16 com apenas 15 disponíveis) e a falta não é exibida. A saída deveria ser bloqueada ou alertada? | Dúvida | `@D4` |
| D5 | Balanço e entrada avulsa não alteram os lotes, e o saldo exibido é recalculado pela soma dos lotes. O saldo exibido pode não refletir o balanço nem a entrada avulsa. | Suspeita de bug | `@D5` |
| D6 | Perfil sem acesso financeiro não vê o custo na entrada de lote, e o lote é registrado com o custo médio atual, não com o da nota. Isso é esperado? | Dúvida | `@D6` |
| D7 | A quantidade mínima de 0,1 vale também para o balanço. Uma contagem física de 0 kg (insumo acabou, estragou ou foi perdido) não pode ser registrada. O balanço deveria aceitar 0? | Dúvida | `@D7` |
| D8 | Após uma saída, o custo médio do insumo não é recalculado com os lotes que sobraram. Ex.: depois da saída de 800 kg de Arroz, resta só o lote de R$ 5,90/kg, mas o custo continua R$ 5,60/kg, e é esse custo que o card "Patrimônio em Estoque" usa. Pode ser intencional (no custo médio móvel, o custo só muda nas entradas). Qual é a regra esperada? | Dúvida | Roteiro do Lab, item 13 |

**Convenção usada nos arquivos `.feature`:**

- `@duvida`: a regra não está definida. O cenário descreve o comportamento atual e a pergunta fica em comentário.
- `@suspeita-bug`: a regra é clara, mas o código parece não cumpri-la. O cenário descreve o comportamento correto esperado.

## 8. Roteiro de validação no Lab

| # | Ação | Resultado esperado | Resultado observado |
|---|---|---|---|
| 1 | Abrir "Estoques e PVPS" com cada perfil de teste | Indicadores e ações conforme a permissão do perfil | A preencher |
| 2 | Inspecionar os lotes do Arroz Parboilizado | Lotes L-77120 e L-77150 com saldos e validades da seção 5 | A preencher |
| 3 | Saída de 800 kg de Arroz | L-77120 esgotado, L-77150 com 450 kg, Kardex com os dois lotes | A preencher |
| 4 | Saída pequena de Peito de Frango | Confirmar se o lote vencido L-89410 é consumido (D1) | A preencher |
| 5 | Abrir "Nova Entrada de Lote (NF-e)" | Confirmar a validade padrão 2026-11-20 (D3) | A preencher |
| 6 | Registrar entrada de lote com validade futura | Saldo e custo médio atualizados, entrada no Kardex | A preencher |
| 7 | Balanço físico de um insumo com lotes | Confirmar se o saldo exibido muda (D5) | A preencher |
| 8 | Abrir entrada de lote com perfil sem acesso financeiro | Campo de custo oculto (D6) | A preencher |
| 9 | Comparar os cards com perfil com e sem acesso financeiro | "Patrimônio em Estoque" só no perfil com acesso; "Registros Kardex" no outro | A preencher |
| 10 | Filtrar itens "vencendo" com insumos vencidos na base | Confirmar se existem itens vencendo não exibidos no card | A preencher |
| 11 | Entrada / Reposição Avulsa de 30 kg em um insumo com lotes | Confirmar se o saldo exibido muda (D5) | A preencher |
| 12 | Tentar registrar um balanço físico com quantidade 0 | Confirmar se o sistema bloqueia o registro (D7) | A preencher |
| 13 | Depois da saída do item 3, conferir o custo médio do Arroz e o card "Patrimônio em Estoque" (perfil com acesso financeiro) | Confirmar se o custo continua R$ 5,60/kg (D8) | A preencher |

## 9. Rastreabilidade com os testes unitários

### 9.1 Organização dos arquivos

Os cenários estão separados por assunto, um arquivo `.feature` por funcionalidade. Os testes unitários seguem a mesma divisão.

| Arquivo Gherkin | Cenários | Teste Vitest relacionado |
|---|---|---|
| `entrada-lote.feature` | 4 | — |
| `saida-pvps.feature` | 9 | `consumo-pvps.test.ts` |
| `movimentacao-manual.feature` | 3 | — |
| `vencimento.feature` | 3 | `vencimento.test.ts` |
| `status-estoque.feature` | 3 | `status-estoque.test.ts` |
| `permissoes-estoque.feature` | 2 | — |

No `saida-pvps.feature`, os cenários estão agrupados com a palavra-chave `Regra`, uma para cada regra de negócio da baixa PVPS.

### 9.2 Vínculo entre cenários e casos de teste

A tag `@CTxx` indica que a regra do cenário também é verificada no teste unitário de mesmo número.

| Arquivo | Cenário Gherkin | Tag | Teste Vitest |
|---|---|---|---|
| `saida-pvps.feature` | Saída menor que o saldo do lote que vence primeiro | `@CT01` | CT01 |
| `saida-pvps.feature` | Saída que esgota o lote que vence primeiro e continua no próximo | `@CT02` | CT02 |
| `saida-pvps.feature` | Saída de arroz atravessando dois lotes registra os lotes no Kardex | `@CT40` | CT40 (lote, marca, quantidade e custo de cada lote consumido) |
| `saida-pvps.feature` | Lote sem saldo é ignorado na baixa | `@CT06` | CT06 |
| `saida-pvps.feature` | Lotes com a mesma validade (D2) | `@CT10` | CT10 |
| `saida-pvps.feature` | Saída de insumo cujo lote mais antigo já está vencido (D1) | `@CT11` | CT11 |
| `saida-pvps.feature` | Saída igual ao saldo total zera todos os lotes | `@CT03` | CT03 |
| `saida-pvps.feature` | Saída maior que o saldo total (D4) | `@CT04` | CT04 |
| `saida-pvps.feature` | Impedir saída com quantidade zero | `@CT07` | CT07 |
| `vencimento.feature` | Classificar a validade do lote ativo mais próximo | `@CT14` `@CT15` `@CT18` `@CT19` `@CT36` `@CT37` | CT14, CT15, CT18, CT19 (vencendo); CT36, CT37 (vencido) |
| `status-estoque.feature` | Prioridade da situação do insumo | `@CT24` `@CT25` `@CT26` `@CT27` `@CT28` `@CT30` | CT24 a CT28 e CT30 |
| `status-estoque.feature` | Saída de arroz e o limite do estoque mínimo | `@CT33` `@CT34` `@CT35` | CT33, CT34, CT35 |
| `status-estoque.feature` | Insumo com saldo acima do mínimo, mas com lote vencido | `@CT28` | CT28 |

Alguns casos existem apenas no nível unitário, porque verificam detalhes internos da função e não um comportamento visível na tela:

- **`consumo-pvps.test.ts`:** CT05 (três lotes fora de ordem), CT08 (quantidade negativa), CT09 (insumo sem lotes), CT12 (arredondamento de decimais) e CT13 (a lista original não é alterada).
- **`vencimento.test.ts`:** CT16 e CT17 (pontos dentro da janela), CT20 (lote sem validade), CT21 e CT38 (valor -0 no fuso de Brasília, que precisa ser tratado igual nas duas funções), CT22 e CT23 (limite de alerta personalizado) e CT39 (lote sem validade não é vencido).
- **`status-estoque.test.ts`:** CT29 e CT31 (vencido e vencendo ao mesmo tempo, combinação que a tela não produz, mas a função aceita) e CT32 (valor padrão do parâmetro de vencido).

Os cenários de entrada de lote, movimentações manuais (entrada avulsa e balanço) e permissões dependem da tela e do fluxo de movimentação (`useInventory`). Eles não têm teste unitário nesta sprint e serão validados no roteiro do Lab (seção 8) e nos testes de API e E2E da Sprint 2.

## 10. Conclusão

O controle de estoque do GastroCore aplica o PVPS de forma automática na saída, consumindo os lotes pela ordem de validade e registrando no Kardex quais lotes foram usados. A situação do insumo prioriza o risco sanitário (vencido) sobre o risco de desabastecimento (baixo).

Foram identificados oito pontos para validação. O mais relevante é o D1: o sistema permite a saída de lotes vencidos, o que entra em conflito com a própria descrição da regra e com a RDC 216.

Os cenários deste mapeamento servirão de base para os testes de API e E2E da Sprint 2, especialmente para o Kardex PVPS.

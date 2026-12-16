Funcionalidade: Controle de lotes, PVPS e alertas de estoque
Como usuario do perfil Rafael
Quero consultar e movimentar os lotes dos produtos
Para garantir a utilizacao adequada do estoque e a seguranca alimentar

Contexto:
Dado que estou autenticado no GastroCore com o perfil Rafael
E acesso o menu Estoque & PVPS
E acesso a secao Itens

Cenario: Baixa priorizando o lote com vencimento mais proximo
Given que um produto possui dois lotes validos
And o lote A vence antes do lote B
And ambos possuem quantidade disponivel
When realizar uma baixa de quantidade compativel com o lote A
Then o sistema deve consumir primeiro o lote A
And o lote B deve permanecer sem alteracao
Resultado 

Cenario: Aviso de vencimento em ate sete dias
Given que um lote possui validade dentro dos proximos sete dias
When consultar os itens do estoque
Then o sistema deve sinalizar o lote como proximo do vencimento
Resultado: passou

Cenario: Identificacao de estoque baixo
Given que um produto possui quantidade abaixo do limite de estoque definido
When consultar os itens do estoque
Then o sistema deve sinalizar estoque baixo
Resultado: passou

Cenario: Identificacao de lote vencido
Given que um lote possui validade anterior a data atual
When consultar os itens do estoque
Then o sistema deve sinalizar que o lote esta vencido
Resultado: passou

Cenario: Importacao de XML com dois lotes do mesmo produto
Given que possuo uma nota fiscal XML com um mesmo produto distribuido em dois lotes
When importar a nota fiscal
Then o sistema deve registrar os dois lotes separadamente
And deve preservar as quantidades e as datas de validade de cada lote
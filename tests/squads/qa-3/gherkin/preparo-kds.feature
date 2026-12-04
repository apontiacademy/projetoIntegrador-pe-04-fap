# language: pt
Funcionalidade: Acompanhar o preparo de um prato na Fila KDS
  Contexto:
    Dado que o Chef Antônio Silva entrou no terminal da cozinha com o PIN 8100
    E que a unidade selecionada no KDS é a Fábrica Alpha (IND-01)

  Cenário: K1 - Abrir a fila do almoço
    Dado que o cardápio de hoje tem pratos escalados para o Almoço
    Quando Antônio abre a aba "Fila KDS" e escolhe o turno "Almoço"
    Então vê um ticket para cada prato do turno com o status "AGUARDANDO INÍCIO"
    E os contadores "Fila", "Fogo" e "Prontos" somam a quantidade de tickets do turno

  Cenário: K2 - Consultar o POP de um prato
    Dado que o primeiro prato do Almoço está com o status "AGUARDANDO INÍCIO"
    Quando Antônio clica em "Ver POP" nesse ticket
    Então abre a gaveta "POP Operacional" com o nome do prato
    E vê a Porção Padrão, o Tempo Estimado, o Fator de Cocção e o Modo de Preparo Padrão
    E não vê nenhum valor em reais

  Cenário: K3 - Iniciar o preparo pelo POP
    Dado que Antônio está com o POP do primeiro prato do Almoço aberto
    Quando clica em "Confirmar Execução no KDS"
    Então a gaveta do POP fecha
    E o ticket passa para o status "EM PRODUÇÃO"
    E o contador "Fogo" aumenta em 1 e o contador "Fila" diminui em 1
    E o ticket mostra o tempo decorrido ao lado da meta, no formato "mm:ss / <meta>m"

  Cenário: K4 - Finalizar o prato
    Dado que o primeiro prato do Almoço está "EM PRODUÇÃO"
    Quando Antônio clica em "FINALIZAR / BUMP"
    Então o ticket passa para o status "EXPEDIDO / PRONTO"
    E o contador "Prontos" aumenta em 1 e o contador "Fogo" diminui em 1

  Cenário: K5 - Alertar preparo acima do tempo meta
    Dado que um prato com meta de 15 minutos está "EM PRODUÇÃO" há 16 minutos
    Quando Antônio olha a Fila KDS
    Então o ticket mostra o status "ATENÇÃO SLA EXCEDIDO"

  Cenário: K6 - Consultar um turno sem pratos escalados
    Dado que não há fichas técnicas escaladas para a Ceia de hoje
    Quando Antônio escolhe o turno "Ceia"
    Então vê a mensagem "Nenhum ticket programado nesta praça ou turno"

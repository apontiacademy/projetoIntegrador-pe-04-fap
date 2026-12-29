RELATÓRIO DE QUALIDADE --- GastroCore ERP / APONTI
Projeto: GastroCore ERP --- Projeto Integrador APONTI
Squad: QA-3
Escopo principal: Compras, Explosão de Compras e Requisições D-1,
com verificações relacionadas a Estoque/PVPS, beneficiamento de
proteínas e contratos da API Supabase/HML.

1. Objetivo
Consolidar os resultados de qualidade observados durante a execução dos
testes do QA-3, registrar defeitos e inconsistências identificados,
documentar evidências disponíveis, delimitar a cobertura efetivamente
exercitada e propor ações para reduzir recorrência de falhas.

Este relatório considera apenas resultados registrados nas execuções e
conversas de teste disponíveis até a data de consolidação. Não
representa uma certificação de produção nem substitui uma nova execução
completa da suíte.

2. Resumo executivo
- Foram exercitados fluxos de interface do Estoque e Requisições D-1,
  regras de estoque/PVPS, beneficiamento de proteínas e contratos REST
  do Supabase.
- Em uma execução inicial, a suíte Playwright apresentou 8 aprovados
  e 3 falhos em 11 testes. Parte das falhas estava associada à
  indisponibilidade da aplicação local; outra parte, a expectativas de
  propriedades incompatíveis com o retorno real da regra PVPS.
- Após ajustes, houve registro de 9 testes: 7 aprovados e 2
  falhos; os grupos de Estoque/PVPS (4/4) e beneficiamento
  (3/3) passaram. O fluxo D-1 ainda dependia da aplicação estar
  disponível e de ajustes de navegação.
- Em execução posterior e direcionada, os dois cenários de interface
  selecionados para acesso ao módulo e abertura do modal D-1 passaram:
  2 aprovados.
- Na validação da API, foi observado GET de daily_menu_plans com
  HTTP 200, mas POST sem credencial válida retornou HTTP 401. O GET de
  stock_requisitions também retornou HTTP 401 em uma tentativa.
  Portanto, os testes autenticados de escrita/leitura desses recursos
  não podem ser considerados aprovados.
- Não há dados consolidados suficientes para calcular um percentual
  global de cobertura de código ou de requisitos. Os números abaixo
  são resultados de execuções específicas, não uma métrica de
  cobertura total.
Avaliação geral: houve progresso relevante nos testes de regras de
negócio e na navegação do módulo D-1. Permanecem pendências de
integração/autenticação da API, validação do fluxo completo de criação e processamento de requisições e consolidação de uma execução integral e reproduzível.

3. Escopo e ambiente
3.1 Funcionalidades exercitadas
- Explosão de compras com cálculo FC x PAX.
- Regras de estoque e PVPS.
- Beneficiamento/processamento de proteínas.
- Acesso ao módulo Estoque e Requisições D-1.
- Abertura do modal de geração/separação D-1 e apresentação de
  cardápio/insumos calculados.
- Contratos REST de daily_menu_plans, proposal_quotes e
  stock_requisitions, conforme tentativas registradas.
3.2 Ambientes e ferramentas
- Aplicação local: http://localhost:3000/ (servida pelo Vite).
- Laboratório: https://lab.gastrocore.cesic.com.br.
- HML: https://hml.gastrocore.cesic.com.br.
- Testes E2E: Playwright, configuração específica em
  tests/squads/qa-3/playwright.config.ts.
- Testes unitários: Vitest.
- API: Supabase/PostgREST, conforme contrato OpenAPI v0.4.0.
A configuração Playwright do QA-3 restringe a execução aos ambientes
Lab/HML oficiais e usa Chromium, pt-BR, um worker e timeout de 45
segundos. A configuração foi mantida sem alteração, conforme restrição
definida durante o trabalho.

Perfil operacional usado nos testes de interface: Rafael Costa ---
Estoquista.
4. Bugs, falhas e inconsistências encontrados
Os itens abaixo distinguem defeitos observados na aplicação/testes de
problemas de configuração ou ambiente. A classificação de prioridade é
uma recomendação de triagem, não uma severidade formal atribuída pela
equipe.ID Área Problema observado Evidência registrada             Situação na última informação disponível
  BUG-01         Ambiente E2E   Aplicação local        net::ERR_CONNECTION_REFUSED ao acessar               Contornado ao iniciar o
indisponível durante   http://1271:3000/                               
servidor local; falha de navegação do                                                                   ambiente, não
Playwright                                                       necessariamente defeito funcional

  BUG-02         PVPS / testes  Asserções esperavam    Falha de expectativa/contrato nos testes da regra PVPS Ajustes realizados; grupo
unitários      propriedades id e                                                           Estoque/PVPS registrado
quantity, mas a                                                             posteriormente com 4/4
função retornava                                                              aprovados
batchId e
quantityConsumed                                                            

  BUG-03         Requisições    O teste não localizava Test timeout of 45000ms exceeded; espera por         Navegação/seletores foram
D-1 /          o botão "Requisições   getByRole('button', { name: /Requisicoes D-1/i });   ajustados posteriormente;
navegação      D-1" e excedia o       snapshot mostrava "Estoque & PVPS" e perfil "RA Rafael dois cenários direcionados
timeout no             Costa Estoquista"                                      passaram
beforeEach                                                                  

  BUG-04         Modal D-1 /    Seletor por nome       Erro Playwright de strict mode com correspondência     Ajuste do seletor
seletor        acessível "Cardápio    duplicada; error-context.md gerado                   necessário; execução
Planejado" encontrou                                                          direcionada posterior
dois elementos,                                                               registrou abertura do modal
causando erro de                                                              aprovada
strict mode                                                                   

  BUG-05         API /          Requisição POST para   HTTP 401; corpo com mensagem Invalid API key         Pendente de configuração e
autenticação   daily_menu_plans                                                            validação das credenciais
rejeitada por chave                                                           do ambiente
inválida/ausente                                                              

  BUG-06         API /          Consulta GET a         HTTP 401; retorno não era uma lista, causando falhas   Pendente de
autenticação   stock_requisitions   em asserções subsequentes                              autenticação/autorização;
retornou não                                                                  não classificar como
autorizado                                                                    defeito funcional do
endpoint sem repetir com
credenciais válidas

  BUG-07         API / dados de Expectativa de         GET de daily_menu_plans retornou HTTP 200, mas havia Requer alinhar massa de
teste          planned_pax positivo registros com planned_pax igual a 0; formatos de     dados e
não correspondeu a     data observados variaram entre DD/MM/AAAA e          contrato/normalização; não
todos os registros     AAAA-MM-DD                                           assumir que todos os
retornados                                                                    registros devem ter PAX
positivo sem regra formal
BUG-08         Testes         Foi identificada       Cenário duplicado em unit/stock-rules.test.ts e      Remoção/ajuste da
unitários      duplicação de cenário  unit/menu-explosion.test.ts                          duplicidade estava em
de "Explosão de                                                               andamento; confirmar no
Compras - FC x PAX" em                                                        estado final do repositório
arquivos de teste
diferentes

4.1 Observações de diagnóstico
1. Falhas em cascata na API: quando o servidor responde um objeto
   de erro 401, asserções que presumem uma lista falham em seguida
   (dados.forEach, validação de campos e identificadores). O
   relatório de teste deve registrar o status HTTP e encerrar a
   validação estrutural daquele caso, evitando classificar erros
   derivados como defeitos independentes.
2. Autenticação: o contrato OpenAPI consultado define os headers
   apikey e Authorization: Bearer, ambos com a chave pública/anon
   key do ambiente. As execuções com Invalid API key indicam que a
   credencial usada não foi aceita. Não registrar a chave em logs ou
   evidências.
3. Dados: a presença de planned_pax = 0 pode indicar massa
   incompleta ou regra de negócio não refletida na asserção. É
   necessário validar a regra antes de transformar isso em defeito do
   produto.
4. Seletores E2E: textos com acentos e nomes acessíveis precisam
   corresponder ao DOM real. O snapshot do Playwright deve ser usado
   para construir seletores estáveis, preferencialmente por getByRole
   com nome exato e escopo do componente.
5. Evidências de teste
5.1 Playwright --- resultados registrados
  Execução         Escopo                                 Resultado Observação
  Execução inicial Suíte QA-3, 11 testes            8 aprovados / 3 Falha de conexão no
falhos D-1 e
incompatibilidade
de propriedades nas
expectativas PVPS

  Execução após    Suíte com 9 testes               7 aprovados / 2 Estoque/PVPS: 4/4
ajustes                                                    falhos aprovados;
beneficiamento: 3/3
aprovados; D-1
ainda pendente
Execução         backoffice-D1.spec.ts,             2 aprovados Execução informada:
direcionada      filtro para acesso ao                            2 passed (8.1s)
posterior        módulo e abertura do modal
Comando da execução direcionada registrada:
$env:QA3_WEB_URL="https://lab.gastrocore.cesic.com.br"
$env:BASE_URL="https://lab.gastrocore.cesic.com.br"

npx playwright test -c .\tests\squads\qa-3\playwright.config.ts e2e/backoffice-D1.spec.ts --grep "deve acessar o modulo|deve abrir o modal" --reporter=list
Resultado registrado:
Running 2 tests using 1 worker
2 passed (8.1s)
A execução direcionada comprova somente os dois cenários selecionados.
Ela não comprova aprovação dos dez cenários do arquivo nem do fluxo D-1
completo.
5.2 Evidências de interface
- O snapshot de falha mostrou a aplicação carregada, a seção "Estoque
  & PVPS" expandida e o perfil RA Rafael Costa Estoquista.
- O timeout ocorreu ao procurar o botão "Requisições D-1"; isso
  apontou para divergência entre o estado/estrutura visível da
  navegação e o seletor usado pelo teste.
- Foi gerado error-context.md pelo Playwright, contendo informações
  do teste, erro e snapshot da página.
- Em tentativa anterior, o modal apresentou correspondência duplicada
  para "Cardápio Planejado", provocando strict mode violation.
5.3 API Supabase/PostgREST
  Recurso                Operação          Resultado observado               Interpretação
  daily_menu_plans     GET               HTTP 200 e resposta JSON em       Leitura básica
formato de lista                  respondeu; ainda
é necessário
validar os campos
e regras de
negócio com massa
consistente

  daily_menu_plans     POST              HTTP 401 --- Invalid API key    Não aprovado;
autenticação não
validada

  stock_requisitions   GET               HTTP 401 em tentativa registrada  Não aprovado;
repetir após
corrigir
autenticação
proposal_quotes      Contrato/schema   Campos de                         Contrato
cliente/evento/PAX/margem/preço   consultado; não
final/status identificados na     há evidência
documentação                      suficiente de
execução
funcional
aprovada
A documentação OpenAPI consultada é a versão 0.4.0 e informa como
headers obrigatórios apikey e Authorization: Bearer. A validação
deve ser repetida com credencial autorizada do ambiente, sem expor
segredos nos relatórios.
6. Cobertura dos testes
6.1 Cobertura funcional comprovada
  Área                    Cobertura exercitada    Resultado comprovado
  Estoque/PVPS            Regras unitárias        4/4 testes aprovados em
relacionadas ao         execução registrada
estoque/PVPS            

  Beneficiamento de       Regras unitárias do     3/3 testes aprovados em
proteínas               processamento de        execução registrada
proteínas               

  Requisições D-1 ---     Acesso ao módulo e      2/2 testes aprovados na
interface               abertura do modal       execução direcionada

  Explosão de compras FC  Cenário unitário        Sem resultado final
x PAX                   exercitado; havia       consolidado
duplicidade de teste    independente nesta
identificada            documentação

  API daily_menu_plans  GET básico e tentativa  GET 200; POST 401
de POST                 

  API                     Tentativa de GET        401; validação de
stock_requisitions                            conteúdo bloqueada pela
autenticação
API proposal_quotes   Consulta ao contrato    Sem execução aprovada documentado comprovada
6.2 Limites da cobertura
- Os resultados acima são contagens de testes executados, não cobertura percentual de linhas, branches, funções ou requisitos.
- Não foi disponibilizado um relatório consolidado de cobertura do Vitest/Istanbul/V8.
- Não há evidência suficiente de uma execução integral final da suíte E2E com todos os cenários D-1 aprovados.
- Não há comprovação de execução autenticada bem-sucedida de POST/GET para todos os recursos REST citados.
- Não foram consolidados resultados para NF-e XML, Kardex completo,devolução parcial e todos os estados de requisição. Esses itens devem permanecer como não comprovados, e não como aprovados ou reprovados.
7. Recomendações
Prioridade alta
1. Regularizar a autenticação da API em HML/Lab. Confirmar a origem e validade da chave anon do projeto, configurar apikey e Authorization: Bearer no cliente de teste e repetir GET/POST.Manter credenciais fora do Git, dos relatórios e dos prints.
2. Separar falha de autenticação de falha de contrato. Nos testes de API, validar primeiro o status HTTP; somente desserializar e percorrer a lista quando a resposta for 2xx e o schema esperado estiver presente.
3. Executar novamente a suíte D-1 completa. Validar, além do acesso e abertura do modal, seleção de cardápio, cálculo/exibição de insumos, geração da requisição, separação, devolução e transições de status previstas.
4. Preservar evidências reproduzíveis. Anexar o comando executado,ambiente, data/hora, commit, resultado do Playwright,error-context.md para falhas e resposta sanitizada da API.Prioridade média
5. Estabilizar seletores E2E. Preferir roles e nomes acessíveis únicos; quando houver elementos duplicados, limitar a busca ao modal ou contêiner correto. Evitar depender de texto com acentuação
inconsistente.
6. Harmonizar contratos de dados. Documentar as propriedades reais retornadas pelas funções PVPS (batchId, quantityConsumed) e manter as asserções alinhadas ao tipo/contrato.
7. Revisar massa de dados de cardápios. Definir se planned_pax = 0 é válido; criar fixtures determinísticas para casos positivos, zero e limites. Padronizar ou normalizar formatos de data.
8. Eliminar testes duplicados. Manter uma única fonte de validação para o cenário FC x PAX ou dividir claramente o objetivo de cada teste, evitando repetição sem cobertura adicional.
9. Completar os testes de integração. Cobrir proposal_quotes e stock_requisitions com cenários autenticados de leitura e escrita,incluindo validação de campos obrigatórios e estados.
Prioridade contínua
10. Medir cobertura automatizada. Configurar relatório de cobertura do Vitest para linhas, funções, branches e statements; estabelecer metas por módulo e publicar o artefato junto ao resultado do CI.
11. Executar regressão por ambiente. Diferenciar claramente resultados de local, Lab e HML. Registrar QA3_WEB_URL e BASE_URL usados, sem alterar a configuração oficial Playwright para contornar falhas.
12. Adotar critérios de saída. Considerar o escopo concluído somente quando a suíte relevante passar no ambiente-alvo, os endpoints forem validados com autenticação correta e as evidências estiverem
vinculadas ao commit avaliado.

8. Conclusão
Os testes realizados demonstraram evolução na estabilidade das regras de Estoque/PVPS, do beneficiamento de proteínas e dos primeiros passos da interface de Requisições D-1. A execução direcionada mais recente registrada aprovou os cenários de acesso ao módulo e abertura do modal.

Entretanto, a validação ainda é parcial. A autenticação da API impediu a aprovação de operações importantes, e não há evidência consolidada de aprovação do fluxo D-1 ponta a ponta nem de cobertura percentual do código. Recomenda-se priorizar a regularização das credenciais de teste,executar a regressão integral do D-1 e publicar os relatórios de cobertura e evidências associados ao commit avaliado.
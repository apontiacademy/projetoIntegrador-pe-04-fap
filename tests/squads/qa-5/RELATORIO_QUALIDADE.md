# Relatório de Qualidade — Squad QA-5

GastroCore ERP v0.4.0 · Sprint 4 · Refs #55

## 1. Resumo executivo

**Veredito: não recomendado para liberação** enquanto os achados críticos (QA5-ANT-01 e SEC-01) não forem corrigidos ou tiverem o risco aceito formalmente.

- Segurança e risco: 9 itens (2 críticos, 5 altos e 2 médios).
- Funcionais: 9 defeitos, com severidade a definir.
- 4 divergências ou dúvidas de requisito aguardando decisão.
- Unitários (30/12/2026): 21 arquivos, 330 passaram, 6 falhas esperadas, 3 `todo`.
- `npm run lint` e `npm run build:hml` passaram (30/12/2026).

## 2. Equipe e entregas por sprint

| Integrante | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 |
|---|---|---|---|---|
| Carla "[matos617](https://github.com/matos617)" (QA Leader) | Gherkin do Backoffice; unitários de custo do dia e CMV | Segurança, RBAC/PIN e apoio ao CI | rbac-security (PIN, KDS, Master Admin) | Integração, PR, slides e pitch |
| Anthony "[anthony-ricardox](https://github.com/anthony-ricardox)" | Gherkin e unitários de Estoque/PVPS | E2E do Backoffice | Negativos de auditoria e PVPS | Unitários, API e cobertura |
| Gustavo "[Gustavodev856](https://github.com/Gustavodev856)" | Integração ao projeto; Açougue e Fator de Correção | Contratos PostgREST | Responsividade mobile | E2E mobile e evidências |
| Kalleby "[Kesdras](https://github.com/Kesdras)" | Unitários de RDC 216 e margem | E2E de KDS e Produção | Negativos de Câmara Fria e Hot Box | CI Gate e suporte a HML |
| Paulo "[paulohluzz](https://github.com/paulohluzz)" | Gherkin e unitários de D-1 e Cubas GN | Unitários de receitas, perdas e estoque | Quebra de proteína e Escape | Matriz de bugs e relatório |

Detalhes em `relatorios-individuais/`.

## 3. Matriz de bugs de segurança e risco

| ID | Módulo | Severidade | Título | Passos para reproduzir | Esperado × obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|
| QA5-ANT-01 | API / segurança | Crítica | Chave pública `anon` lê `pin` e `password_hash` em `app_users` | `GET /rest/v1/app_users?select=pin,password_hash&limit=0` com a chave `anon` | 401/403 × **200** | Confirmado no HML (20/12) | `api/anthony-seguranca-api/exposicao-app-users.spec.mjs`; políticas em `supabase/schema.sql:320-362` |
| SEC-01 | RBAC / sessão | Crítica | Papel elevado editando `role` no `localStorage` | 1. Entrar no KDS com PIN de cozinheiro. 2. Trocar `role` para `admin` no `localStorage`. 3. Recarregar | Backoffice bloqueado × liberado | Reproduzido em build local de staging | `e2e/carla-seguranca-rbac-e2e/specs/protecao-rotas-sessao.spec.ts` |
| SEC-02 | Autenticação | Alta | Senha em texto puro no `localStorage` | 1. Autenticar com perfil de demonstração. 2. Inspecionar a sessão no `localStorage` | Sem senha × campo `password` gravado | Reproduzido em build local de staging | `e2e/carla-seguranca-rbac-e2e/specs/protecao-rotas-sessao.spec.ts` |
| QA5-ANT-02 | Autenticação | Alta | Usuário sem `password_hash` entra com qualquer senha | Login por e-mail de usuário com `password_hash` nulo e senha qualquer | Recusa × aceita | Teste unitário (Supabase simulado) | `unit/anthony-cobertura-unit/login-email.test.ts`; `src/services/authService.ts:77` |
| QA5-ANT-03 | Autenticação | Alta | Senha gravada em texto puro em `password_hash` | Cadastrar usuário e observar o dado enviado ao banco | Hash no servidor × senha original | Teste unitário e código | `unit/anthony-cobertura-unit/login-email.test.ts`; `authService.ts:221` |
| QA5-ANT-04 | Autorização | Alta | E-mail contendo "cesic" vira Master Admin | Login com usuário de `app_users` cujo e-mail contém "cesic" | Só contas autorizadas × `isMasterAdmin` verdadeiro | Teste unitário | `unit/anthony-cobertura-unit/login-email.test.ts`; `authService.ts:88` |
| QA5-ANT-11 | Backup | Alta | Backup lê chaves diferentes das que o app grava | 1. Usar o app. 2. Gerar backup. 3. Restaurar | Dados presentes × backup sem os dados | Teste unitário; falta confirmar na tela | `unit/anthony-cobertura-unit/backup-restore.test.ts`; `src/utils/systemBackup.ts:37,96` |
| SEC-05 / ANT-05 | PIN | Média | Bloqueio de PIN é contornado (limpar `sessionStorage` ou abrir outra aba) | 1. Errar o PIN 5 vezes. 2. Limpar `sessionStorage` ou abrir outra aba. 3. Digitar PIN válido | Continua bloqueado × entra | Build local de staging e teste unitário | `e2e/carla-seguranca-rbac-e2e/specs/pin-auth.spec.ts`; `unit/anthony-cobertura-unit/login-pin.test.ts` |
| QA5-ANT-10 | RBAC | Média | Perfil ausente no mapa herda permissões do admin | Carregar mapa de permissões sem a entrada do cozinheiro | Nenhuma permissão × vê valores financeiros | Teste unitário | `unit/anthony-cobertura-unit/permissoes-rbac.test.ts`; `src/data/permissionsData.ts:22` |

Testes com `test.fail()` ou `it.fails` ficam verdes enquanto o defeito existe. Verde não significa corrigido. SEC-05 e QA5-ANT-05 descrevem o mesmo defeito e contam uma vez.

### Defeitos funcionais (Anthony)

| ID | Módulo | Passos para reproduzir | Obtido (esperado é o contrário) | Severidade | Evidência |
|---|---|---|---|---|---|
| FUN-01 | Cardápio | Com auditoria bloqueada, usar "Replicar para outra data" em dia passado | Grava o cardápio | A definir | Spec negativo da Sprint 3 |
| FUN-02 | PVPS / RDC 216 | Dar saída em insumo com lote vencido | Consome o lote vencido | A definir | Spec negativo e unitários |
| FUN-03 | Estoque | Dar saída maior que o saldo | Zera o estoque e o Kardex registra mais do que havia | A definir | Spec negativo e unitários |
| FUN-04 | Kardex | Registrar movimento depois das 21h | Aparece no dia seguinte (UTC) | A definir | `relatorios-individuais/anthony.md` |
| FUN-05 | Fichas técnicas | Salvar ficha usando "Adicionar Insumo" | Ficha com linha extra de 1 kg | A definir | Idem |
| FUN-06 | PVPS | Abrir a gaveta de lotes antes da primeira saída | Ordem de entrada, não de validade | A definir | Idem |
| FUN-07 | PVPS | Ver "PVPS Lote X" | Mostra o último lote que entrou | A definir | Idem |
| FUN-08 | Estoque | Esgotar um lote | Continua em "Lotes Ativos" com 0,0 kg | A definir | Idem |
| FUN-09 | Estoque | Abrir "Novo Insumo" | Validade sugerida no passado | A definir | Idem |

Spec negativo: `e2e/anthony-auditoria-pvps-e2e/specs/anthony-negative-rdc216.spec.ts`. Os problemas de acessibilidade, interface e dúvidas de regra estão no relatório do Anthony.

**Candidatos a confirmar no Lab (Gherkin da Carla):** colaborador cadastrado pela tela não entra por PIN; Financeiro (somente leitura) pode alterar a trava de auditoria.

**Problemas da automação, já corrigidos na integração:** 7 testes de PIN fora da configuração; contrato de API exigia 200 e o HML responde 206; rascunho do CI com erro de indentação, suítes de escrita no HML e credenciais faltando.

## 4. Divergências e dúvidas (decisão do Tech Lead)

| ID | Ponto | Observação |
|---|---|---|
| SEC-03 / ANT-06 | Nutricionista vê valores em R$, contra o SRS | O código indica escolha intencional |
| SEC-04 / ANT-07 | Nutricionista acessa Estoque e PVPS, contra o SRS | Idem |
| ANT-08 | Nutricionista acessa Orçamentos e Eventos | SRS × código |
| ANT-09 | Permissões de cozinheiro e atendente divergem do SRS | Sem efeito visível na tela |

## 5. Cobertura por módulo

| Módulo | Camada | Cobertura (linhas) |
|---|---|---|
| RBAC (`permissionsData`) | Unit + E2E | 100% |
| Autenticação (`authService`) | Unit + E2E | 85,7% |
| Precificação (`pricingStrategy`) | Unit | 100% |
| Cardápio e receitas (`menuMath`, `recipeMath`) | Unit | 97,2% e 85,7% |
| NF-e (`nfeXmlParser`) | Unit | 80,8% |
| Estoque e PVPS (`stockRules`) | Unit + E2E | 64,2% |
| KDS (`kioskUtils`) | Unit + E2E | 24,6% |
| Backup, ambiente e moeda | Unit | 100% |
| Telas React | E2E | não medida por linha |
| API PostgREST | Contratos | 18 de 31 operações têm teste (58%); no CI só as leituras |

Cobertura total de `src/`: 8,81% das linhas (antes 5,13%). Medição do Anthony em 20/12; detalhes em `unit/anthony-cobertura-unit/COBERTURA.md`.

## 6. E2E: última execução registrada

Resultados registrados pela equipe. **Atualizar com a execução do CI.**

| Grupo | Resultado |
|---|---|
| Backoffice, KDS e RDC 216 | 19 de 28 passaram; falhas em seletores e expectativas, sem bug confirmado |
| Auditoria e PVPS | 29/12 (Anthony): 5 passam e 3 provam defeitos (FUN-01 a 03). Uma rodada anterior teve falha no helper `BancoSimulado` |
| Câmara Fria, Hot Box, proteína e Escape | 3 de 3 (Kalleby) e 2 de 2 (Paulo) |
| Segurança, PIN e RBAC | 58 de 61; 2 falhas na verificação da interface, 1 ignorado |
| Mobile 390×844 | 5 de 5 |
| PINs, cooldown e Master Admin (7 testes) | Ainda sem resultado: a configuração não os encontrava (corrigido nesta entrega) |

## 7. Evidências

O workflow `qa-5-ci.yml` publica relatório HTML, traces e vídeos como artefatos `qa-5-evidencias-*` (14 dias). Evidências não são versionadas no Git.

## 8. Recomendações

1. Substituir as políticas `USING (true)` para `anon` e proteger `pin` e `password_hash`.
2. Validar papel, sessão e tentativas de PIN no servidor.
3. Guardar somente hash de senha e recusar login sem senha cadastrada.
4. Definir Master Admin por campo controlado no servidor.
5. Fazer permissões falharem fechadas e usar as mesmas chaves no backup e no app.
6. Decidir as divergências SRS × código.
7. Estabilizar `BancoSimulado` e os seletores de Backoffice e KDS.
8. Impedir consumo de lote vencido, saída acima do saldo e gravação em dia auditado.
9. Criar banco descartável para testar as escritas de API (o HML é somente leitura).

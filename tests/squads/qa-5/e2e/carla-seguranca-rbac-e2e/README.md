# Integrante 5 — Segurança, RBAC/PIN e Integração CI (QA-5, Sprint 2)

Testes E2E (Playwright) dos 7 perfis do Lab, da autenticação por PIN, da matriz RBAC, do isolamento do KDS
e da proteção de rotas/sessão. Só rodam no Lab (`lab.gastrocore.cesic.com.br`) ou em `localhost`:
a trava está em `playwright.config.ts`. Nunca em PRD.

## Como rodar (da raiz do repositório)

```bash
npx playwright install chromium          # uma vez por máquina
cp tests/squads/qa-5/.env.example tests/squads/qa-5/.env.local   # só o teste de e-mail do admin usa senha

# desktop (RBAC, PIN, KDS, rotas/sessão)
npx playwright test --config tests/squads/qa-5/playwright.config.ts --project e2e-seguranca
# celular 390x844
npx playwright test --config tests/squads/qa-5/playwright.config.ts --project e2e-seguranca-mobile
# só os testes rápidos de fumaça
npx playwright test --config tests/squads/qa-5/playwright.config.ts --project e2e-seguranca --grep "@smoke"
```

Os testes entram por **PIN** (os PINs estão no SRS e na tela do Lab), então não precisam de senha. A única
exceção é "admin entra por e-mail e senha", que é pulado se `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` não existirem.

## O que cada arquivo cobre

| Arquivo | Requisito da Sprint 2 (Integrante 5) | Referência |
|---|---|---|
| `specs/pin-auth.spec.ts` | Testar autenticação por PIN; 7 perfis; cooldown 60 s; bloqueio `isMasterAdmin`; troca de PIN no KDS; login por e-mail (negativos) | RF-004, BDD 02, `login-pin.feature` |
| `specs/rbac-backoffice.spec.ts` | Validar permissões RBAC; acessos permitidos e negados; R$ por perfil; divergências SRS × sistema | SRS §2, `rbac-matriz.feature` |
| `specs/kds-isolamento.spec.ts` | Cozinheiro/atendente travados no KDS, sem Backoffice e com ZERO R$ (4 estações + Modo Cubas); saída do supervisor (1,2 s); celular 390x844 | BDD 02, RF-001..004, `kds-rbac.feature` |
| `specs/protecao-rotas-sessao.spec.ts` | Proteção de funcionalidades e rotas (link direto do KDS sem login, sessão adulterada) | SRS RF-004 |

Convenção das etiquetas: `@smoke`, `@negativo`, `@seguranca`, `@mobile` e `@bug-confirmado`.

## Testes marcados com `test.fail()` (defeitos confirmados)

`SEC-01` a `SEC-05` (ver `relatorio-achados.md`) descrevem o comportamento **seguro/esperado**. Como o sistema
ainda não o cumpre, o teste usa `test.fail()`: a suíte fica verde enquanto o defeito existir e **fica vermelha
quando alguém corrigir** (aviso para remover o `test.fail`). Cada um tem um teste "de evidência" ou a anotação
com o motivo.

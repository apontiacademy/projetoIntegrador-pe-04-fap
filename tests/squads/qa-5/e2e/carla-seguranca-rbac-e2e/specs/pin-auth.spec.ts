/**
 * Integrante 5 — Autenticação por PIN e por e-mail/senha (RF-004, BDD 02, Gherkin login-pin.feature).
 * Roda no Lab ou em localhost. Cada teste abre o próprio contexto: sem sessão compartilhada.
 */
import { expect, test } from 'playwright/test';
import { AcessoPage } from '../pages/acesso.page';
import { PERFIS, PAPEIS_BACKOFFICE, PAPEIS_KDS, type Papel } from '../support/perfis';
import { lerSessao, semearUsuariosLocais } from '../support/sessao';

const MSG_PIN_INVALIDO = /PIN operacional não reconhecido/;
const MSG_BLOQUEIO = /Muitas tentativas inválidas\. Aguarde \d+s/;

test.describe('Autenticação por PIN — 7 perfis @pin @smoke', () => {
  for (const papel of [...PAPEIS_BACKOFFICE, ...PAPEIS_KDS] as Papel[]) {
    const perfil = PERFIS[papel];
    test(`PIN ${perfil.pin} (${papel}) abre o shell ${perfil.shellInicial === 'kds' ? 'KDS' : 'Backoffice'}`, async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      const sessao = await lerSessao(page);
      expect(sessao?.role, 'o papel gravado na sessão deve ser o do PIN digitado').toBe(papel);
      expect(sessao?.email).toBe(perfil.email);
    });
  }
});

test.describe('Autenticação por PIN — teclado e visor @pin', () => {
  test('o visor mascara os dígitos e o botão de confirmar só habilita com 4 dígitos', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abrirAbaPin();

    await acesso.digitarPin('810');
    await expect(acesso.visorPin).toHaveText('•••');
    await expect(acesso.visorPin).not.toContainText('8');
    await expect(acesso.botaoConfirmarPin).toBeDisabled();
  });

  test('Apagar dígito remove só o último', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abrirAbaPin();

    await acesso.digitarPin('810');
    await page.getByRole('button', { name: 'Apagar dígito' }).click();
    await expect(acesso.visorPin).toHaveText('••');
  });

  test('PIN inexistente é recusado, o visor é limpo e nenhuma sessão é criada @negativo', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.entrarPorPin({ pin: '0000' });

    await expect(acesso.mensagemDeErro(MSG_PIN_INVALIDO)).toBeVisible();
    await expect(acesso.visorPin).toHaveText('');
    await expect(acesso.estacoesKds).toHaveCount(0);
    await expect(acesso.menuLateral).toHaveCount(0);
    expect(await lerSessao(page)).toBeNull();
  });
});

test.describe('Autenticação por PIN — bloqueio por tentativas (60 s) @pin @seguranca', () => {
  test('4 PINs inválidos ainda não bloqueiam; o PIN correto entra', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abrirAbaPin();
    for (let i = 0; i < 4; i++) await acesso.digitarPin('0000');
    await acesso.digitarPin(PERFIS.cozinheiro.pin);
    await acesso.esperarShell('kds');
  });

  test('5 PINs inválidos acionam o cooldown: até o PIN correto é recusado e, após 60 s, volta a funcionar', async ({ page }) => {
    // O relógio simulado evita esperar 60 s de verdade. O contador de tentativas usa Date.now().
    await page.clock.install();
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abrirAbaPin();

    for (let i = 0; i < 5; i++) await acesso.digitarPin('0000');

    await acesso.digitarPin(PERFIS.cozinheiro.pin);
    await expect(acesso.mensagemDeErro(MSG_BLOQUEIO)).toBeVisible();
    await expect(acesso.estacoesKds).toHaveCount(0);
    expect(await lerSessao(page), 'nenhuma sessão pode nascer durante o bloqueio').toBeNull();

    await page.clock.fastForward(61_000);
    await acesso.digitarPin(PERFIS.cozinheiro.pin);
    await acesso.esperarShell('kds');
  });

  /**
   * SEC-05 (defeito): o contador de tentativas fica no sessionStorage. Quem limpa o armazenamento
   * (DevTools) ou abre outra aba/janela anônima zera o bloqueio, e um PIN de 4 dígitos tem só 10 mil
   * combinações. O esperado seria o bloqueio persistir fora do navegador (servidor).
   * test.fail(): a suíte fica verde enquanto o defeito existir e avisa quando for corrigido.
   */
  test('SEC-05 limpar o armazenamento da sessão NÃO deveria zerar o bloqueio @bug-confirmado', async ({ page }) => {
    test.fail(true, 'SEC-05: o bloqueio de PIN é só do lado do cliente (sessionStorage) e pode ser burlado.');
    await page.clock.install();
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abrirAbaPin();
    for (let i = 0; i < 5; i++) await acesso.digitarPin('0000');
    await acesso.digitarPin(PERFIS.cozinheiro.pin);
    await expect(acesso.mensagemDeErro(MSG_BLOQUEIO)).toBeVisible();

    await page.evaluate(() => sessionStorage.clear());
    await acesso.digitarPin(PERFIS.cozinheiro.pin);

    // Comportamento seguro: continua bloqueado e não abre o KDS.
    await expect(acesso.estacoesKds).toHaveCount(0);
  });
});

test.describe('Autenticação por PIN — conta isMasterAdmin @pin @seguranca', () => {
  test('conta Master nunca autentica por PIN (controle: usuário comum com PIN entra)', async ({ page }) => {
    // Usuários criados só neste navegador. A conta Master real é restrita ao Tech Lead (@sem-credencial).
    await semearUsuariosLocais(page, [
      { id: 'qa5-comum', email: 'qa5.comum@exemplo.test', name: 'QA5 Comum', password: 'x1234', role: 'gerente', unitId: 'all', pin: '9998' },
      { id: 'qa5-master', email: 'qa5.master@exemplo.test', name: 'QA5 Master', password: 'x1234', role: 'admin', unitId: 'all', pin: '9999', isMasterAdmin: true },
    ]);
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abrirAbaPin();

    // Master: recusado, mesmo com o PIN "cadastrado".
    await acesso.digitarPin('9999');
    await expect(acesso.mensagemDeErro(MSG_PIN_INVALIDO)).toBeVisible();
    expect(await lerSessao(page)).toBeNull();

    // Controle: prova que o cadastro local funciona e que o motivo da recusa é o isMasterAdmin.
    await acesso.digitarPin('9998');
    await acesso.esperarShell('backoffice');
    expect((await lerSessao(page))?.role).toBe('gerente');
  });
});

test.describe('Troca rápida de operador no KDS @pin @kds', () => {
  test('Trocar PIN: cozinheiro passa a atendente sem sair do KDS; PIN errado mostra erro; Escape fecha', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.cozinheiro);

    await acesso.botaoTrocarPin.click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    await acesso.digitarPin('0000', modal);
    await expect(modal.getByText(MSG_PIN_INVALIDO)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(acesso.estacoesKds).toBeVisible();
    expect((await lerSessao(page))?.role).toBe('cozinheiro');

    await acesso.botaoTrocarPin.click();
    await acesso.digitarPin(PERFIS.atendente.pin, page.getByRole('dialog'));
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(acesso.estacoesKds).toBeVisible();
    await expect(acesso.botaoSegurarBackoffice).toHaveCount(0);
    expect((await lerSessao(page))?.role).toBe('atendente');
  });
});

test.describe('Login por e-mail e senha (aba Escritório) @login', () => {
  test('senha errada é recusada com a mensagem do perfil de demonstração @negativo', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.entrarPorEmail(PERFIS.gerente.email, 'senha-errada-qa5');

    await expect(acesso.mensagemDeErro('Senha incorreta para este perfil de demonstração.')).toBeVisible();
    await expect(acesso.abaEscritorio).toBeVisible();
    expect(await lerSessao(page)).toBeNull();
  });

  test('e-mail não cadastrado é recusado @negativo', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.entrarPorEmail('ninguem.qa5@exemplo.test', 'qualquer-senha');

    await expect(
      acesso.mensagemDeErro('Usuário não encontrado. Verifique o e-mail ou crie uma nova conta.')
    ).toBeVisible();
    expect(await lerSessao(page)).toBeNull();
  });

  test('campos vazios não autenticam (validação do formulário)', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abaEscritorio.click();
    await acesso.botaoEntrar.click();

    await expect(acesso.campoEmail).toBeVisible();
    expect(await lerSessao(page)).toBeNull();
  });

  test('a senha é digitada mascarada e o botão "Ver senha" a revela', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.abaEscritorio.click();
    await expect(acesso.campoSenha).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Ver senha' }).click();
    await expect(page.getByRole('button', { name: 'Ocultar senha' })).toBeVisible();
  });

  test('admin entra por e-mail e senha e vê o Backoffice completo', async ({ page }) => {
    const email = process.env.E2E_ADMIN_EMAIL;
    const senha = process.env.E2E_ADMIN_PASSWORD;
    test.skip(!email || !senha, 'Defina E2E_ADMIN_EMAIL e E2E_ADMIN_PASSWORD no .env.local (ver .env.example).');

    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await acesso.entrarPorEmail(email!, senha!);
    await acesso.esperarShell('backoffice');
    await expect(acesso.itemDoMenu('Configurações & Equipe')).toBeVisible();
    expect((await lerSessao(page))?.role).toBe('admin');
  });

  test('"Novo Acesso" mostra a política B2B e não oferece auto cadastro', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir();
    await page.getByRole('button', { name: 'Novo Acesso', exact: true }).click();

    await expect(page.getByText('Política de Acesso Corporativo B2B')).toBeVisible();
    await expect(page.getByRole('link', { name: /Falar com o Suporte CESIC/ })).toBeVisible();
    await expect(page.locator('form')).toHaveCount(0);
  });
});

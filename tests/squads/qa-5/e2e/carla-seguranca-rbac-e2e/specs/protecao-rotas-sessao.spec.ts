/**
 * Integrante 5 — Proteção de rotas e da sessão.
 * O app é uma SPA sem rotas por URL: o "roteamento" é o estado da aba ativa mais o parâmetro de link
 * direto do KDS (?mode=kiosk ou caminho /kiosk). Aqui conferimos que nada disso funciona sem login e
 * que a sessão salva no navegador não dá poder extra a quem a adultera.
 */
import { expect, test } from 'playwright/test';
import { AcessoPage } from '../pages/acesso.page';
import { PERFIS } from '../support/perfis';
import { adulterarSessao, lerSessao } from '../support/sessao';

test.describe('Rotas sem login @rotas @seguranca', () => {
  for (const caminho of ['/', '/?mode=kiosk', '/?mode=kiosk&unit=unit-industrial', '/?mode=kiosk&shift=almoco']) {
    test(`${caminho} sem sessão mostra o login e nenhum dado operacional`, async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.abrir(caminho);

      await expect(acesso.abaEscritorio).toBeVisible();
      await expect(acesso.abaPin).toBeVisible();
      await expect(acesso.estacoesKds).toHaveCount(0);
      await expect(acesso.menuLateral).toHaveCount(0);
      await expect(page.getByText('Painel Geral')).toHaveCount(0);
      expect(await lerSessao(page)).toBeNull();
    });
  }

  test('o link direto do KDS, depois do login por PIN, abre o KDS (e não o Backoffice)', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir('/?mode=kiosk');
    await acesso.entrarPorPin(PERFIS.admin);
    await expect(acesso.estacoesKds).toBeVisible();
  });
});

test.describe('Sessão salva no navegador @sessao @seguranca', () => {
  test('a sessão sobrevive ao recarregamento e traz o papel do PIN', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.estoquista);

    await page.reload();
    await acesso.esperarShell('backoffice');
    await expect(acesso.itemDoMenu('Estoque & PVPS')).toBeVisible();
    await expect(acesso.itemDoMenu('Painel Geral')).toHaveCount(0);
  });

  /**
   * SEC-01 (defeito crítico): authService.getCurrentUser() mistura a sessão salva com o cadastro padrão
   * e deixa o campo "role" vir da sessão. Quem edita "role" no DevTools (localStorage) vira admin ao
   * recarregar: um cozinheiro travado no KDS ganha o Backoffice inteiro. O esperado é o papel vir do
   * cadastro (ou de um token validado pelo servidor), nunca de um campo editável no navegador.
   * test.fail(): verde enquanto o defeito existir; quando corrigirem, o teste avisa para remover o test.fail.
   */
  test('SEC-01 cozinheiro não deveria virar admin editando "role" no localStorage @bug-confirmado', async ({ page }) => {
    test.fail(true, 'SEC-01: o papel é lido de um campo editável da sessão (escalação de privilégio no cliente).');
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.cozinheiro);

    expect(await adulterarSessao(page, { role: 'admin' })).toBe(true);
    await page.reload();

    // Comportamento seguro: continua no KDS, sem menu de Backoffice.
    await expect(acesso.estacoesKds).toBeVisible();
    await expect(page.getByText('Configurações & Equipe')).toHaveCount(0);
    await expect(page.getByText('Painel Geral')).toHaveCount(0);
  });

  test('SEC-01 (evidência) o papel adulterado é aceito: o cozinheiro passa a ver o menu de admin', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.cozinheiro);
    await adulterarSessao(page, { role: 'admin' });
    await page.reload();

    await expect(acesso.menuLateral).toBeVisible();
    await expect(acesso.itemDoMenu('Configurações & Equipe')).toBeVisible();
  });

  /**
   * SEC-02: a sessão gravada no localStorage inclui a senha em texto puro (o objeto do usuário inteiro
   * é salvo por setSession). Qualquer script ou pessoa com acesso ao navegador lê a senha.
   */
  test('SEC-02 a sessão salva não deveria conter a senha @bug-confirmado', async ({ page }) => {
    test.fail(true, 'SEC-02: setSession grava o campo "password" do usuário no localStorage.');
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.admin);

    const sessao = await lerSessao(page);
    expect(sessao).not.toBeNull();
    expect(sessao).not.toHaveProperty('password');
  });

  test('a sessão adulterada com e-mail de outro perfil não troca o nome nem o rótulo (campos protegidos)', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.gerente);
    // getCurrentUser() reaplica nome, e-mail e isMasterAdmin do cadastro: tentar virar Master não funciona.
    await adulterarSessao(page, { isMasterAdmin: true, name: 'Invasor' });
    await page.reload();

    await expect(page.getByText('Portal Master CESIC')).toHaveCount(0);
    await expect(page.getByText('Invasor')).toHaveCount(0);
  });
});

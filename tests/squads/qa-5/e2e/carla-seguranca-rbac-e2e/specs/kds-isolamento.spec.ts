/**
 * Integrante 5 — Dual-Shell: isolamento do cozinheiro (PIN 8100) e do atendente (PIN 8200) no KDS
 * (SRS RF-004, BDD 02 oficial, Gherkin kds-rbac.feature). O foco é segurança: nada de Backoffice e ZERO R$.
 */
import { expect, test } from 'playwright/test';
import { AcessoPage, PADRAO_VALOR_EM_REAIS } from '../pages/acesso.page';
import { ESTACOES_KDS, PERFIS, PAPEIS_KDS, TODOS_OS_ITENS_DE_MENU } from '../support/perfis';
import { lerSessao } from '../support/sessao';

for (const papel of PAPEIS_KDS) {
  const perfil = PERFIS[papel];

  test.describe(`KDS travado — ${papel} (PIN ${perfil.pin}) @kds @rbac`, () => {
    test('abre só o KDS em tema escuro, com "Sair" e SEM o botão "Segure p/ Backoffice" no DOM @smoke', async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      await expect(page.locator('div.dark').first()).toBeVisible();
      await expect(acesso.botaoSair).toBeVisible();
      await expect(acesso.botaoSegurarBackoffice).toHaveCount(0);
      await expect(page.getByText('Segure p/ Backoffice')).toHaveCount(0);
      for (const item of TODOS_OS_ITENS_DE_MENU) {
        await expect(page.getByRole('button', { name: new RegExp(`^${item.replace('&', '\\&')}`) })).toHaveCount(0);
      }
    });

    test('nenhuma das 4 estações do KDS exibe valor em R$ @financeiro', async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      for (const estacao of ESTACOES_KDS) {
        await acesso.estacoesKds.getByRole('button', { name: new RegExp(estacao, 'i') }).click();
        await expect(page.locator('main')).not.toBeEmpty();
        expect(await acesso.textoDaTela(), `R$ visível na estação "${estacao}"`).not.toMatch(PADRAO_VALOR_EM_REAIS);
      }
    });

    test('Balança em Modo Cubas (GN): lançar perda não mostra R$ nem margem @financeiro', async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      await acesso.estacoesKds.getByRole('button', { name: /Balança Desperdício/i }).click();
      await page.getByRole('button', { name: /Modo Cubas/i }).click();
      expect(await acesso.textoDaTela()).not.toMatch(PADRAO_VALOR_EM_REAIS);
      expect(await acesso.textoDaTela()).not.toMatch(/margem/i);
    });

    test('recarregar a página e abrir o link do KDS mantém o terminal travado', async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      await page.reload();
      await expect(acesso.estacoesKds).toBeVisible();
      await expect(acesso.menuLateral).not.toContainText('Painel Geral');

      await page.goto('/?mode=kiosk');
      await expect(acesso.estacoesKds).toBeVisible();
      await expect(acesso.botaoSegurarBackoffice).toHaveCount(0);

      await page.goto('/');
      await expect(acesso.estacoesKds).toBeVisible();
      await expect(page.getByText('Painel Geral')).toHaveCount(0);
    });

    test('"Sair" encerra a sessão e volta para a tela de login', async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      await acesso.botaoSair.click();
      await expect(acesso.abaEscritorio).toBeVisible();
      await expect(acesso.estacoesKds).toHaveCount(0);
      expect(await lerSessao(page)).toBeNull();

      // Voltar/recarregar não recupera a sessão.
      await page.reload();
      await expect(acesso.abaEscritorio).toBeVisible();
    });
  });
}

test.describe('Perfil com Backoffice no KDS — saída do supervisor @kds @rbac', () => {
  test('admin vê "Segure p/ Backoffice": toque curto não sai; segurar 1,2 s volta ao Backoffice', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.abrir('/?mode=kiosk');
    await acesso.entrarPorPin(PERFIS.admin);
    await expect(acesso.estacoesKds).toBeVisible();

    const botao = acesso.botaoSegurarBackoffice;
    await expect(botao).toBeVisible();
    const caixa = (await botao.boundingBox())!;
    const x = caixa.x + caixa.width / 2;
    const y = caixa.y + caixa.height / 2;

    // Soltar antes de 1,2 s não sai do KDS.
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(400);
    await page.mouse.up();
    await expect(acesso.estacoesKds).toBeVisible();

    // Segurar além de 1,2 s volta ao Backoffice.
    // O rótulo encolhe para "Saindo N%" e o mouse parado pode sair do botão, cancelando a ação.
    await page.mouse.move(0, 0);
    await botao.dispatchEvent('pointerdown');
    await expect(acesso.estacoesKds).toBeHidden({ timeout: 5_000 });
    await expect(acesso.menuLateral).toBeVisible();
    await expect(acesso.itemDoMenu('Painel Geral')).toBeVisible();
  });
});

test.describe('KDS no celular (390x844) @mobile @kds @rbac', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const papel of PAPEIS_KDS) {
    test(`${papel}: PIN no celular abre o KDS sem rolagem lateral, sem Backoffice e sem R$`, async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.abrir();
      await acesso.abaPin.tap();
      await acesso.digitarPin(PERFIS[papel].pin);
      await expect(acesso.estacoesKds).toBeVisible();

      await expect(acesso.botaoSegurarBackoffice).toHaveCount(0);
      expect(await acesso.textoDaTela()).not.toMatch(PADRAO_VALOR_EM_REAIS);

      const transbordou = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(transbordou, 'a tela não pode rolar na horizontal em 390 px').toBe(false);
    });
  }
});

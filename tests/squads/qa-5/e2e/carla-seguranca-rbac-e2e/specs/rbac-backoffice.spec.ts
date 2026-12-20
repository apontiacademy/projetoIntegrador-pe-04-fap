/**
 * Integrante 5 — Matriz RBAC do Backoffice (SRS §2, Gherkin rbac-matriz.feature).
 * Entra por PIN (sem depender de senha) e confere, por perfil: menu lateral, módulos negados e valores em R$.
 */
import { expect, test, type Page } from 'playwright/test';
import { AcessoPage, PADRAO_VALOR_EM_REAIS } from '../pages/acesso.page';
import { PERFIS, PAPEIS_BACKOFFICE, TODOS_OS_ITENS_DE_MENU } from '../support/perfis';

/** Abre cada módulo permitido e junta o texto visível, para procurar R$ em qualquer tela do perfil. */
async function textoDeTodosOsModulos(page: Page, acesso: AcessoPage, modulos: string[]): Promise<string> {
  let texto = '';
  for (const modulo of modulos) {
    await acesso.abrirModulo(modulo);
    await expect(page.getByText(/Módulo Restrito para o seu Perfil/)).toHaveCount(0);
    texto += `\n${await acesso.textoDaTela()}`;
  }
  return texto;
}

test.describe('RBAC Backoffice — menu lateral por perfil @rbac @smoke', () => {
  for (const papel of PAPEIS_BACKOFFICE) {
    const perfil = PERFIS[papel];

    test(`${papel}: vê só os módulos permitidos e nenhum dos negados`, async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      for (const item of TODOS_OS_ITENS_DE_MENU) {
        if (perfil.menuPermitido.includes(item)) {
          await expect(acesso.itemDoMenu(item), `${papel} deveria ver "${item}"`).toBeVisible();
        } else {
          await expect(acesso.itemDoMenu(item), `${papel} NÃO deveria ver "${item}"`).toHaveCount(0);
        }
      }
    });

    test(`${papel}: cada módulo permitido abre sem a tela "Módulo Restrito"`, async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      for (const item of perfil.menuPermitido) {
        await acesso.abrirModulo(item);
        await expect(page.getByText(/Módulo Restrito para o seu Perfil/), `"${item}" abriu restrito para ${papel}`).toHaveCount(0);
        await expect(page.locator('main')).not.toBeEmpty();
      }
    });
  }

  test('somente o admin gerencia unidades e permissões (gerente não vê Cozinhas & Filiais nem Configurações)', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.gerente);
    await expect(acesso.itemDoMenu('Cozinhas & Filiais')).toHaveCount(0);
    await expect(acesso.itemDoMenu('Configurações & Equipe')).toHaveCount(0);
  });

  test('a conta Master (Portal CESIC) não aparece para nenhum dos 7 perfis @sem-credencial', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.admin);
    await expect(page.getByText('Portal Master CESIC')).toHaveCount(0);
    await expect(page.getByText('Provedor SaaS')).toHaveCount(0);
  });
});

test.describe('RBAC Backoffice — valores em R$ (canViewFinancials) @rbac @financeiro', () => {
  for (const papel of PAPEIS_BACKOFFICE) {
    const perfil = PERFIS[papel];
    // O teste do papel "nutricionista" tem comportamento próprio (SEC-03), no bloco de divergências abaixo.
    if (papel === 'nutricionista') continue;

    test(`${papel}: ${perfil.vêFinanceiroNoSistema ? 'vê' : 'NÃO vê'} valores em R$`, async ({ page }) => {
      const acesso = new AcessoPage(page);
      await acesso.entrarEEsperarShell(perfil);

      const texto = await textoDeTodosOsModulos(page, acesso, perfil.menuPermitido);
      if (perfil.vêFinanceiroNoSistema) {
        expect(texto).toMatch(PADRAO_VALOR_EM_REAIS);
      } else {
        expect(texto).not.toMatch(PADRAO_VALOR_EM_REAIS);
      }
    });
  }
});

test.describe('Divergências SRS × sistema — para a QA Leader levar ao Tech Lead @rbac @bug-confirmado', () => {
  /**
   * SEC-03: o SRS v5.0 (§2) diz que a Nutricionista NÃO visualiza valores em R$ (canViewFinancials = Não),
   * mas permissionsData.ts define verCustosFinanceiros: true para ela (com o comentário "Nutricionista RT
   * controla Custo/PAX") e o Lab mostra R$ no Painel Geral, nas Fichas Técnicas e em Orçamentos.
   * Pode ser o SRS desatualizado ou defeito no código: quem decide é o Tech Lead.
   * test.fail(): fica verde enquanto divergir; quando alinhar (SRS ou código), este teste avisa para ser removido.
   */
  test('SEC-03 nutricionista não deveria ver R$ (SRS §2)', async ({ page }) => {
    test.fail(true, 'SEC-03: SRS diz "Não" para canViewFinancials da nutricionista, o sistema mostra R$.');
    const perfil = PERFIS.nutricionista;
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(perfil);

    const texto = await textoDeTodosOsModulos(page, acesso, perfil.menuPermitido);
    expect(texto).not.toMatch(PADRAO_VALOR_EM_REAIS);
  });

  test('o sistema mostra R$ para a nutricionista (comportamento atual, registrado como evidência)', async ({ page }) => {
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.nutricionista);
    const texto = await textoDeTodosOsModulos(page, acesso, ['Painel Geral', 'Fichas Técnicas']);
    expect(texto).toMatch(PADRAO_VALOR_EM_REAIS);
  });

  /**
   * SEC-04: o SRS (§2) marca "Estoque, Lotes PVPS & Kardex = Não" para a Nutricionista; o sistema libera
   * o módulo "Estoque & PVPS" (permissionsData.ts, comprasEstoque: true, com comentário de que é intencional).
   */
  test('SEC-04 nutricionista não deveria ver o módulo Estoque & PVPS (SRS §2)', async ({ page }) => {
    test.fail(true, 'SEC-04: SRS diz "Não" para Estoque/Kardex da nutricionista, o sistema libera o módulo.');
    const acesso = new AcessoPage(page);
    await acesso.entrarEEsperarShell(PERFIS.nutricionista);
    await expect(acesso.itemDoMenu('Estoque & PVPS')).toHaveCount(0);
  });
});

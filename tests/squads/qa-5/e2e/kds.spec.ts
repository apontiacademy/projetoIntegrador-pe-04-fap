import { expect, test } from 'playwright/test';
import { BalancaDesperdicioPage } from './kalleby-KDS-Producao-E2E/pages/BalancaDesperdicioPage';
import { FilaKdsPage } from './kalleby-KDS-Producao-E2E/pages/FilaKdsPage';
import { KdsShellPage } from './kalleby-KDS-Producao-E2E/pages/KdsShellPage';
import { TemperaturaRdcPage } from './kalleby-KDS-Producao-E2E/pages/TemperaturaRdcPage';

const baseURL = process.env.E2E_BASE_URL || 'https://lab.gastrocore.cesic.com.br';
const chefEmail = process.env.E2E_KDS_CHEF_EMAIL || 'chef@gastrolab.com.br';
const chefPassword = process.env.E2E_KDS_CHEF_PASSWORD || 'LabChef#2026';

test.describe('Sprint 2 — KDS e Produção no Lab', () => {
  let shell: KdsShellPage;

  test.beforeEach(async ({ page }) => {
    shell = new KdsShellPage(page);
    await shell.abrir(baseURL);
    await shell.autenticarSeNecessario(chefEmail, chefPassword);
    await expect(shell.navEstacoes).toBeVisible();
  });

  test('abre a fila de produção e o POP Drawer sem valores em reais', async ({ page }) => {
    await shell.abrirEstacao('Fila KDS');
    const fila = new FilaKdsPage(page);
    await expect(shell.areaPrincipal).toContainText(/fila|produção/i);
    await shell.validarZeroValoresFinanceiros();

    await expect(await fila.abrirPrimeiroPop(), 'a fila deve oferecer um POP operacional').toBe(true);
    await fila.validarConteudoPopSemR$();
    await fila.fecharPop();
  });

  test('registra perda no Modo Cubas (GN) com grupo alimentar e sem R$', async ({ page }) => {
    await shell.abrirEstacao('Balança Desperdício');
    const balanca = new BalancaDesperdicioPage(page);

    await balanca.selecionarModoCubas();
    await balanca.selecionarCategoria('Sobra Limpa');
    await balanca.selecionarGrupoAlimentar('Bovino');
    await balanca.selecionarQuantidadeCubas('3');
    await balanca.selecionarPesoPorCuba('4 kg');

    await expect(page.getByText('Bovino', { exact: true }).last()).toBeVisible();
    await expect(page.getByText('3 cuba(s) × 4,0 kg/cuba', { exact: true })).toBeVisible();
    await shell.validarZeroValoresFinanceiros();

    await balanca.registrarPesagemEValidarSucesso();
    await shell.validarZeroValoresFinanceiros();
  });

  test('registra aferição térmica conforme RDC 216', async ({ page }) => {
    await shell.abrirEstacao('Temperatura RDC');
    const termometria = new TemperaturaRdcPage(page);

    await termometria.informarTemperatura('68');
    await termometria.validarStatusConforme();
    await termometria.gravarAfericaoEValidarHistorico();
  });
});

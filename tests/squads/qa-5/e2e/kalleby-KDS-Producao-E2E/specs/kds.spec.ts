import { test } from 'playwright/test';
import { KdsShellPage } from '../pages/KdsShellPage';
import { FilaKdsPage } from '../pages/FilaKdsPage';
import { BalancaDesperdicioPage } from '../pages/BalancaDesperdicioPage';
import { TemperaturaRdcPage } from '../pages/TemperaturaRdcPage';
import { DespensaRapidaPage } from '../pages/DespensaRapidaPage';

const BASE_URL =
  process.env.E2E_BASE_URL || 'https://lab.gastrocore.cesic.com.br';
const KDS_EMAIL =
  process.env.E2E_KDS_CHEF_EMAIL || 'chef@gastrolab.com.br';
const KDS_PASSWORD =
  process.env.E2E_KDS_CHEF_PASSWORD || 'LabChef#2026';

test.describe('Sprint 2 — KDS e Produção (POM)', () => {
  let shell: KdsShellPage;

  test.beforeEach(async ({ page }) => {
    shell = new KdsShellPage(page);
    await shell.abrir(BASE_URL);
    await shell.autenticarSeNecessario(KDS_EMAIL, KDS_PASSWORD);
  });

  test('1. Fila KDS exibe cardápio sem R$', async () => {
    await shell.abrirEstacao('Fila KDS');
    await shell.selecionarPrimeiraUnidadeSeDisponivel();
    await shell.validarZeroValoresFinanceiros();
  });

  test('2. Transição de status na Fila KDS (Iniciar -> Finalizar)', async ({ page }) => {
    const fila = new FilaKdsPage(page);
    await shell.abrirEstacao('Fila KDS');

    if (await fila.iniciarPrimeiroPreparo()) {
      await fila.finalizarPrimeiroTicket();
    }
  });

  test('3. POP Drawer exibe modo de preparo sem R$', async ({ page }) => {
    const fila = new FilaKdsPage(page);
    await shell.abrirEstacao('Fila KDS');

    if (await fila.abrirPrimeiroPop()) {
      await fila.validarConteudoPopSemR$();
      await fila.fecharPop();
    }
  });

  test('4. Balança registra pesagem em kg', async ({ page }) => {
    const balanca = new BalancaDesperdicioPage(page);
    await shell.abrirEstacao('Balança Desperdício');

    await balanca.selecionarCategoria('Sobra Limpa');
    await balanca.selecionarModoPesoDireto();
    await balanca.adicionarPesoRapido('+2 kg');
    await balanca.registrarPesagemEValidarSucesso();
    await shell.validarZeroValoresFinanceiros();
  });

  test('5. Termometria RDC 216 grava aferição conforme', async ({ page }) => {
    const termometria = new TemperaturaRdcPage(page);
    await shell.abrirEstacao('Temperatura RDC');

    await termometria.informarTemperatura('68');
    await termometria.validarStatusConforme();
    await termometria.gravarAfericaoEValidarHistorico();
  });

  test('6. Despensa Rápida realiza baixa sem R$', async ({ page }) => {
    const despensa = new DespensaRapidaPage(page);
    await shell.abrirEstacao('Despensa Rápida');

    await despensa.realizarBaixaRapidaUnidade(1);
    await shell.validarZeroValoresFinanceiros();
  });
});
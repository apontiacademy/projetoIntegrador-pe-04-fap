import { expect, test } from 'playwright/test';
import { TemperaturaRdcPage } from '../pages/TemperaturaRdcPage';

const BASE_URL = 'https://lab.gastrocore.cesic.com.br/';
const CHEF_EMAIL = 'chef@gastrolab.com.br';
const CHEF_PASSWORD = process.env.CHEF_PASSWORD || 'LabChef#2026';

test.describe('RDC 216 — Câmara Fria e Hot Box', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByPlaceholder('nome@empresa.com.br').fill(CHEF_EMAIL);
    await page.getByPlaceholder('••••••••').fill(CHEF_PASSWORD);
    await page.getByRole('button', { name: /entrar no sistema/i }).click();

    await expect(page.getByRole('button', { name: /temperatura rdc/i })).toBeVisible();
  });

  test('Câmara Fria a 4,0 °C deve ser registrada como Conforme', async ({ page }) => {
    const rdcPage = new TemperaturaRdcPage(page);

    await rdcPage.abrirEstacaoTemperaturaRdc();
    await rdcPage.selecionarEquipamento('Câmara Fria 01 (Proteínas)');
    await rdcPage.informarTemperatura('4');
    await rdcPage.validarConformeAoVivo();
    await rdcPage.gravarAfericao('CONFORME RDC 216');
    await rdcPage.validarRegistroNoHistorico(
      'Câmara Fria 01 (Proteínas)',
      '4,0',
      'CONFORME RDC 216'
    );
  });

  test('Câmara Fria a 8,0 °C deve sinalizar desvio crítico e gravar como Não Conforme/Desvio', async ({
    page,
  }) => {
    const rdcPage = new TemperaturaRdcPage(page);

    await rdcPage.abrirEstacaoTemperaturaRdc();
    await rdcPage.selecionarEquipamento('Câmara Fria 01 (Proteínas)');
    await rdcPage.informarTemperatura('8');
    await rdcPage.validarDesvioCriticoAoVivo(/acima do limite sanitário de 4 °c/i);
    await rdcPage.gravarAfericao('DESVIO CRÍTICO');
    await rdcPage.validarRegistroNoHistorico('Câmara Fria 01 (Proteínas)', '8,0', 'DESVIO');
  });

  test('Hot Box abaixo de 60 °C deve sinalizar desvio na validação térmica', async ({ page }) => {
    const rdcPage = new TemperaturaRdcPage(page);

    await rdcPage.abrirEstacaoTemperaturaRdc();
    await rdcPage.selecionarEquipamento('Expedição Hot Box Transportada');
    await rdcPage.informarTemperatura('59.9');
    await rdcPage.validarDesvioCriticoAoVivo();
    await rdcPage.gravarAfericao('DESVIO CRÍTICO');
    await rdcPage.validarRegistroNoHistorico(
      'Expedição Hot Box Transportada',
      '59,9',
      'DESVIO'
    );
  });
});
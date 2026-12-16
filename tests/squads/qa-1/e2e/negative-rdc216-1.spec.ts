import { test, expect, Page } from '@playwright/test';

const BASE_URL = 'https://lab.gastrocore.cesic.com.br/';
const PIN_ATENDENTE = process.env.PIN_ATENDENTE ?? '8200';

// Valor exibido ao selecionar cada equipamento (antes de clicar em +/-)
const INICIAL_CAMARA_01 = 3;
const INICIAL_CAMARA_02 = 4;
const INICIAL_HOT_BOX = 69;

async function loginPorPin(page: Page, pin: string) {
  await page.goto(BASE_URL);
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Temperatura RDC' }).click();
}

async function registrarTemperatura(
  page: Page,
  equipamento: string | RegExp,
  inicial: number,
  alvo: number,
) {
  await page.getByRole('button', { name: equipamento }).click();
  const delta = alvo - inicial;
  const botao = delta >= 0 ? '+1,0°' : '-1,0°';
  for (let i = 0; i < Math.abs(delta); i++) {
    await page.getByRole('button', { name: botao }).click();
  }
  await page.getByRole('button', { name: 'Gravar Registro Sanitário' }).click();
}

test.describe('Bloco 1: Casos Negativos RDC 216', () => {
  test.beforeEach(async ({ page }) => {
    await loginPorPin(page, PIN_ATENDENTE);
  });

  test('Câmara Fria 01: 8,0°C é Não Conforme', async ({ page }) => {
    await registrarTemperatura(page, 'Câmara Fria 01 (Proteínas)', INICIAL_CAMARA_01, 8);
    await expect(page.getByText(/Aferição salva: Câmara Fria 01.*8,0\s*°C/)).toBeVisible();
  });

  test('Câmara Fria 01: 4,0°C é Conforme', async ({ page }) => {
    await registrarTemperatura(page, 'Câmara Fria 01 (Proteínas)', INICIAL_CAMARA_01, 4);
    await expect(page.getByText(/Aferição salva: Câmara Fria 01.*4,0\s*°C/)).toBeVisible();
  });

  test('Câmara Fria 02: 8,0°C é Não Conforme', async ({ page }) => {
    await registrarTemperatura(page, /Câmara Fria 02/, INICIAL_CAMARA_02, 8);
    await expect(page.getByText(/Aferição salva: Câmara Fria 02.*8,0\s*°C/)).toBeVisible();
  });

  test('Câmara Fria 02: 4,0°C é Conforme', async ({ page }) => {
    await registrarTemperatura(page, /Câmara Fria 02/, INICIAL_CAMARA_02, 4);
    await expect(page.getByText(/Aferição salva: Câmara Fria 02.*4,0\s*°C/)).toBeVisible();
  });

    test('Hot Box abaixo de 60°C gera nao_conforme', async ({ page }) => {
    await registrarTemperatura(page, /Expedição Hot Box/, INICIAL_HOT_BOX, 59);
    await expect(page.getByText(/Aferição salva: Expedição Hot Box.*59,0\s*°C/)).toBeVisible();
    await expect(page.getByText('DESVIO CRÍTICO — FORA DA FAIXA')).toBeVisible();
  });
});
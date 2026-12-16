
import { test, expect, type Page } from '@playwright/test';

const APP_URL =
  process.env.PLAYWRIGHT_BASE_URL ??
  'https://lab.gastrocore.cesic.com.br/';

const PIN_COZINHEIRO = '8100';
const PIN_ATENDENTE = '8200';

// Realiza o login pelo PIN e acessa o ambiente operacional.
async function entrarNoKDS(page: Page, pin: string) {
  await page.goto(APP_URL);

  await page.getByRole('button', {
    name: 'Cozinha PIN',
  }).click();

  for (const digito of pin) {
    await page.getByRole('button', {
      name: digito,
      exact: true,
    }).click();
  }

  await page.getByRole('button', {
    name: 'Temperatura RDC',
  }).click();
}

// Verifica se existe algum acesso ao Backoffice.
async function verificarAusenciaDeBackoffice(page: Page) {
  await expect(
    page.getByRole('button', { name: /Backoffice/i })
  ).toHaveCount(0);

  await expect(
    page.getByRole('link', { name: /Backoffice/i })
  ).toHaveCount(0);

  await expect(
    page.getByText('Segure p/ Backoffice', { exact: true })
  ).toHaveCount(0);
}

// Verifica se a tela apresenta valores monetários em reais.
async function verificarAusenciaDeValoresEmReais(page: Page) {
  const conteudoDaTela = await page.locator('body').innerText();

  expect(
    conteudoDaTela,
    'O perfil operacional não deve visualizar valores em R$.'
  ).not.toMatch(/R\$/i);
}

test.describe('QA-1 — Isolamento Dual-Shell: Cozinheiro e Atendente', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/rest/v1/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '[]',
      });
    });

    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('Cozinheiro PIN 8100 não deve acessar o Backoffice nem visualizar valores em R$', async ({
    page,
  }) => {
    await entrarNoKDS(page, PIN_COZINHEIRO);

    await verificarAusenciaDeBackoffice(page);
    await verificarAusenciaDeValoresEmReais(page);
  });

  test('Atendente PIN 8200 não deve acessar o Backoffice nem visualizar valores em R$', async ({
    page,
  }) => {
    await entrarNoKDS(page, PIN_ATENDENTE);

    await verificarAusenciaDeBackoffice(page);
    await verificarAusenciaDeValoresEmReais(page);
  });
});

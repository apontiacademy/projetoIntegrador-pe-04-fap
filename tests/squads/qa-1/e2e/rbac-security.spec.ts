import { test, expect, type Page } from '@playwright/test';

const APP_URL =
  process.env.PLAYWRIGHT_BASE_URL ??
  process.env.E2E_BASE_URL ??
  'https://lab.gastrocore.cesic.com.br/';

// ============================================================================
// PARTE 1 — Autor: Lucas
// Escopo: Isolamento Dual-Shell do Cozinheiro (8100) e Atendente (8200)
// sem acesso ao Backoffice e sem valores em R$
// ============================================================================

const PIN_COZINHEIRO = '8100';
const PIN_ATENDENTE = '8200';

async function entrarNoKDSRbac(page: Page, pin: string) {
  await page.goto(APP_URL);

  await page.getByRole('button', { name: 'Cozinha PIN' }).click();

  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).click();
  }

  await page.getByRole('button', { name: 'Temperatura RDC' }).click();
}

async function verificarAusenciaDeBackoffice(page: Page) {
  await expect(page.getByRole('button', { name: /Backoffice/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Backoffice/i })).toHaveCount(0);
  await expect(
    page.getByText('Segure p/ Backoffice', { exact: true }),
  ).toHaveCount(0);
}

async function verificarAusenciaDeValoresEmReais(page: Page) {
  const conteudoDaTela = await page.locator('body').innerText();

  expect(
    conteudoDaTela,
    'O perfil operacional não deve visualizar valores em R$.',
  ).not.toMatch(/R\$/i);
}

test.describe('Parte 1 (Lucas) — QA-1 Isolamento Dual-Shell: Cozinheiro e Atendente', () => {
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
    await entrarNoKDSRbac(page, PIN_COZINHEIRO);

    await verificarAusenciaDeBackoffice(page);
    await verificarAusenciaDeValoresEmReais(page);
  });

  test('Atendente PIN 8200 não deve acessar o Backoffice nem visualizar valores em R$', async ({
    page,
  }) => {
    await entrarNoKDSRbac(page, PIN_ATENDENTE);

    await verificarAusenciaDeBackoffice(page);
    await verificarAusenciaDeValoresEmReais(page);
  });
});

// ============================================================================
// PARTE 2 — Autor: Natália
// Escopo: Cooldown de 60s após 5 PINs errados na tela de acesso
// ============================================================================

const INVALID_PINS = ['9999', '1111', '2222', '3333', '4444'];

async function digitarPinRbac(page: Page, pin: string) {
  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).click();
  }
}

test.describe('Parte 2 (Natália) — QA-1 RBAC / Segurança: Cooldown de 60s após 5 PINs errados', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(APP_URL);
    await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  });

  test('deve aplicar bloqueio/cooldown de 60s após 5 tentativas incorretas de PIN', async ({
    page,
  }) => {
    for (const pin of INVALID_PINS) {
      await digitarPinRbac(page, pin);
      await page.waitForTimeout(300);
    }

    // 6ª tentativa para acionar/confirmar o cooldown após 5 erros
    await digitarPinRbac(page, '5555');
    await page.waitForTimeout(300);

    const bodyText = await page.locator('body').innerText();
    const hasCooldownOrBlock =
      /muitas tentativas|bloquead|cooldown|60\s*s|59\s*s|5\d\s*s|1\s*min|aguarde/i.test(
        bodyText,
      );

    expect(
      hasCooldownOrBlock,
      `Cooldown/bloqueio não encontrado após 5 PINs errados (+ 6ª tentativa). Texto da tela:\n${bodyText}`,
    ).toBeTruthy();
  });
});

// ============================================================================
// PARTE 3 — Autor: Paulo
// Escopo: Bloqueio do Master Admin na tela rápida e fechamento de
// modais/drawers com a tecla Escape
// ============================================================================

async function abrirTelaPinRbac(page: Page) {
  await page.goto(APP_URL);
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  await expect(page.getByText('Acesso Rápido Chão de Fábrica')).toBeVisible();
}

async function entrarComoAdminRbac(page: Page) {
  await page.goto(APP_URL);
  await page.getByText('Helena Tavares', { exact: true }).click();
  await expect(page.getByText('Desperdício Acumulado')).toBeVisible();
}

test.describe('Parte 3 (Paulo) — QA-1 RBAC: Master Admin bloqueado na tela rápida', () => {
  test('Tela rápida não oferece acesso ao Master Admin', async ({ page }) => {
    await abrirTelaPinRbac(page);

    await expect(
      page.getByRole('button', { name: /Acesso CESIC Master/ }),
    ).toHaveCount(0);
    await expect(page.getByText('Portal Provedor CESIC Tech')).toHaveCount(0);
  });
});

test.describe('Parte 3 (Paulo) — QA-1 Escape fecha modais e drawers', () => {
  test.beforeEach(async ({ page }) => {
    await entrarComoAdminRbac(page);
  });

  test('Drawer de desperdício fecha com Escape', async ({ page }) => {
    await page.getByText('Desperdício Acumulado').click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('Modal de importação fecha com Escape', async ({ page }) => {
    await page.getByRole('button', { name: /Estoque & PVPS/ }).click();
    await page.getByRole('button', { name: 'Importar', exact: true }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });
});

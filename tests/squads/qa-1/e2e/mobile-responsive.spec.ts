import { test, expect, type Page } from '@playwright/test';

const APP_URL =
  process.env.PLAYWRIGHT_BASE_URL ?? 'https://lab.gastrocore.cesic.com.br/';
const PIN_ATENDENTE = process.env.PIN_ATENDENTE ?? '8200';

test.use({
  viewport: { width: 390, height: 844 },
});

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const metrics = await page.evaluate(() => {
    const docScrollWidth = document.documentElement.scrollWidth;
    const bodyScrollWidth = document.body ? document.body.scrollWidth : 0;
    const innerWidth = window.innerWidth;

    return {
      docScrollWidth,
      bodyScrollWidth,
      innerWidth,
      hasOverflow:
        docScrollWidth > innerWidth || bodyScrollWidth > innerWidth,
    };
  });

  expect(
    metrics.hasOverflow,
    `Overflow horizontal em "${contextLabel}": docScrollWidth=${metrics.docScrollWidth}, bodyScrollWidth=${metrics.bodyScrollWidth}, innerWidth=${metrics.innerWidth}`,
  ).toBe(false);
}

async function loginPorPin(page: Page, pin: string) {
  await page.goto(APP_URL);
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Temperatura RDC' }).click();
}

async function loginAs(page: Page, userName: string) {
  await page.goto(APP_URL);
  await page.getByRole('button', { name: new RegExp(userName, 'i') }).click();
}

test.describe('Responsividade Mobile 390x844 (Sem Overflow Horizontal)', () => {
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

  test('tela inicial não deve ter rolagem horizontal em 390x844', async ({
    page,
  }) => {
    await page.goto(APP_URL);
    await assertNoHorizontalOverflow(page, 'Tela inicial');
  });

  test('fluxo Temperatura RDC não deve ter rolagem horizontal em 390x844', async ({
    page,
  }) => {
    await loginPorPin(page, PIN_ATENDENTE);
    await assertNoHorizontalOverflow(page, 'Temperatura RDC');

    await page.getByRole('button', { name: /Câmara Fria 01/ }).click();
    await assertNoHorizontalOverflow(page, 'Temperatura RDC - Câmara Fria 01');
  });

  test('fluxo Estoque & PVPS não deve ter rolagem horizontal em 390x844', async ({
    page,
  }) => {
    await loginAs(page, 'Carlos Henrique');
    await assertNoHorizontalOverflow(page, 'Home após login');

    const mobileNav = page.getByRole('navigation', {
      name: 'Navegação rápida mobile',
    });
    await mobileNav.getByRole('button', { name: /Estoque/i }).click();
    await assertNoHorizontalOverflow(page, 'Estoque & PVPS');

    await page.getByRole('button', { name: /Açougue \/ Proteínas/ }).click();
    await assertNoHorizontalOverflow(page, 'Açougue / Proteínas');
  });

  test('fluxo Cardápio não deve ter rolagem horizontal em 390x844', async ({
    page,
  }) => {
    await loginAs(page, 'Carlos Henrique');

    const mobileNav = page.getByRole('navigation', {
      name: 'Navegação rápida mobile',
    });
    await mobileNav.getByRole('button', { name: 'Cardápio', exact: true }).click();
    await assertNoHorizontalOverflow(page, 'Cardápio');
  });
});
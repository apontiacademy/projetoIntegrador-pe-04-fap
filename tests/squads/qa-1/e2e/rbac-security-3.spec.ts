import { test, expect, type Page } from '@playwright/test';

const APP_URL =
  process.env.PLAYWRIGHT_BASE_URL ?? 'https://lab.gastrocore.cesic.com.br/';

// ============================================================================
// PARTE 5: Paulo
// Escopo: Bloqueio do Master Admin na tela rápida (PIN) e fechamento de
// modais/drawers com a tecla Escape
// ============================================================================

const PIN_MASTER = '9900';

// Conta Master SaaS com PIN, injetada no cadastro local para provar que o
// terminal de PIN recusa isMasterAdmin mesmo quando o PIN existe.
const MASTER_COM_PIN = {
  id: 'qa-master-pin',
  email: 'qa.master@cesic.com.br',
  name: 'QA Master CESIC',
  role: 'admin',
  pin: PIN_MASTER,
  isMasterAdmin: true,
};

async function abrirTelaPin(page: Page) {
  await page.goto(APP_URL);
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  await expect(page.getByText('Acesso Rápido Chão de Fábrica')).toBeVisible();
}

async function digitarPin(page: Page, pin: string) {
  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).click();
  }
}

async function entrarComoAdmin(page: Page) {
  await page.goto(APP_URL);
  await page.getByText('Helena Tavares', { exact: true }).click();
  await expect(page.getByText('Desperdício Acumulado')).toBeVisible();
}

test.describe('Parte 5 (Paulo) — QA-1 RBAC: Master Admin bloqueado na tela rápida', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((master) => {
      // O prefixo muda por ambiente (dev local / lab de homologação)
      for (const prefixo of ['gastrocore_dev_', 'gastrocore_hml_']) {
        localStorage.setItem(
          `${prefixo}registered_users_list`,
          JSON.stringify([master]),
        );
      }
    }, MASTER_COM_PIN);
  });

  test('Acesso rápido do Chão de Fábrica não lista o Master Admin', async ({ page }) => {
    await abrirTelaPin(page);
    const secaoKds = page.getByText(/CHÃO DE FÁBRICA/i).locator('..');
    await expect(secaoKds.getByText(/Master/i)).toHaveCount(0);
  });

  test('PIN de conta Master Admin é recusado no terminal', async ({ page }) => {
    await abrirTelaPin(page);
    await digitarPin(page, PIN_MASTER);

    await expect(
      page.getByText('PIN operacional não reconhecido. Verifique com o gerente da unidade.'),
    ).toBeVisible();
    await expect(page.getByText('Acesso Rápido Chão de Fábrica')).toBeVisible();
    await expect(page.getByText('Portal Provedor CESIC Tech')).toHaveCount(0);
  });
});

test.describe('Parte 5 (Paulo) — QA-1 Acessibilidade: Escape fecha modais e drawers', () => {
  test.beforeEach(async ({ page }) => {
    await entrarComoAdmin(page);
  });

  test('Drawer de desperdício fecha com Escape', async ({ page }) => {
    await page.getByText('Desperdício Acumulado').click();
    const drawer = page.getByRole('dialog', {
      name: 'Análise de Desperdício ANVISA RDC 216',
    });
    await expect(drawer).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('Modal de importação de insumos fecha com Escape', async ({ page }) => {
    await page.getByRole('button', { name: /Estoque & PVPS/ }).click();
    await page.getByRole('button', { name: 'Importar', exact: true }).click();
    const modal = page.getByRole('dialog', {
      name: 'Importação de insumos & XML NF-e',
    });
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });
});

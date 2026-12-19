import { expect, test, type Page } from 'playwright/test';

async function abrirTelaPin(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cozinha PIN' }).click();
  await expect(page.getByText('Acesso Rápido Chão de Fábrica')).toBeVisible();
}

async function digitarPin(page: Page, pin: string) {
  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).click();
  }
}

async function verificarShellOperacional(page: Page) {
  await expect(page.getByRole('button', { name: /Backoffice/i })).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/R\$/);
  await expect(page.getByRole('navigation', { name: 'Estações do KDS' })).toBeVisible();
}

for (const operador of [
  { pin: '8100', nome: 'Chef Antônio Silva', papel: 'Cozinheiro' },
  { pin: '8200', nome: 'Larissa Gomes', papel: 'Atendente' },
]) {
  test(`isolamento Dual-Shell do ${operador.papel} via PIN ${operador.pin}`, async ({ page }) => {
    await abrirTelaPin(page);
    await digitarPin(page, operador.pin);

    await expect(page.getByText(operador.nome)).toBeVisible();
    await verificarShellOperacional(page);
  });
}

test('troca entre os perfis operacionais sem perder o isolamento', async ({ page }) => {
  await abrirTelaPin(page);
  await digitarPin(page, '8100');
  await expect(page.getByText('Chef Antônio Silva')).toBeVisible();

  await page.getByRole('button', { name: 'Trocar PIN' }).click();
  const modal = page.getByRole('dialog', { name: 'Troca Rápida por PIN' });
  await expect(modal).toBeVisible();

  for (const digito of '8200') {
    await modal.getByRole('button', { name: digito, exact: true }).click();
  }

  await expect(modal).toBeHidden();
  await expect(page.getByText('Larissa Gomes')).toBeVisible();
  await verificarShellOperacional(page);
});

test('bloqueia por 60 segundos depois de cinco PINs errados', async ({ page }) => {
  await abrirTelaPin(page);

  for (let tentativa = 1; tentativa <= 5; tentativa++) {
    await digitarPin(page, '0001');
    await expect(page.getByText(/PIN operacional não reconhecido|Aguarde \d+s/)).toBeVisible();
  }

  await digitarPin(page, '8200');
  await expect(page.getByText(/Aguarde (60|[4-6][0-9])s para tentar novamente/i)).toBeVisible();
});

test('Master Admin nao autentica por PIN e nao aparece na tela rapida', async ({ page }) => {
  await page.addInitScript(() => {
    const master = {
      id: 'user-master-teste',
      email: 'master@cesic.com.br',
      password: 'MasterTeste#2026',
      pin: '9999',
      name: 'Master CESIC Teste',
      role: 'admin',
      unitId: 'all',
      roleLabel: 'Master SaaS',
      companyName: 'CESIC',
      isMasterAdmin: true,
    };
    for (const prefix of ['gastrocore_dev_', 'gastrocore_hml_']) {
      localStorage.setItem(`${prefix}registered_users_list`, JSON.stringify([master]));
    }
  });

  await abrirTelaPin(page);
  await expect(page.getByText('Acesso CESIC Master')).toHaveCount(0);

  await digitarPin(page, '9999');
  await expect(page.getByText(/PIN operacional não reconhecido|Aguarde \d+s/)).toBeVisible();
  await expect(page.getByText('Master CESIC Teste')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Estações do KDS' })).toHaveCount(0);
});

test('fecha modal de troca de PIN com Escape', async ({ page }) => {
  await abrirTelaPin(page);
  await digitarPin(page, '8100');
  await expect(page.getByText('Chef Antônio Silva')).toBeVisible();

  await page.getByRole('button', { name: 'Trocar PIN' }).click();
  const modal = page.getByRole('dialog', { name: 'Troca Rápida por PIN' });
  await expect(modal).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});

test('@mobile layout operacional 390x844 nao tem overflow horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await abrirTelaPin(page);
  await digitarPin(page, '8200');

  await expect(page.getByText('Larissa Gomes')).toBeVisible();
  await verificarShellOperacional(page);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
});

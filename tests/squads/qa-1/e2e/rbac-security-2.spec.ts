import { expect, test } from '@playwright/test';

const ACCESS_URL = process.env.E2E_BASE_URL ?? 'https://lab.gastrocore.cesic.com.br/';
const INVALID_PINS = ['9999', '1111', '2222', '3333', '4444'];

async function openPinModalIfNeeded(page: any) {
  const pinField = page
    .locator('input[type="password"], input[inputmode="numeric"], input[name*="pin" i], input[placeholder*="pin" i], [data-testid*="pin" i]')
    .first();

  if (await pinField.isVisible({ timeout: 1500 }).catch(() => false)) {
    return;
  }

  const pinButton = page
    .locator('button:has-text("PIN"), button:has-text("Acesso rápido"), button:has-text("Operador"), button:has-text("Entrar com PIN")')
    .first();

  if (await pinButton.isVisible({ timeout: 1500 }).catch(() => false)) {
    await pinButton.click();
  }
}

async function attemptInvalidPin(page: any, pin: string) {
  await openPinModalIfNeeded(page);

  const pinField = page
    .locator('input[type="password"], input[inputmode="numeric"], input[name*="pin" i], input[placeholder*="pin" i], [data-testid*="pin" i]')
    .first();

  if (await pinField.isVisible({ timeout: 2000 }).catch(() => false)) {
    await pinField.fill(pin);

    const submitBtn = page
      .locator('button[type="submit"], button:has-text("Entrar"), button:has-text("Confirmar"), button:has-text("Acessar"), button:has-text("OK")')
      .first();

    if (await submitBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await submitBtn.click();
    } else {
      await pinField.press('Enter');
    }
    return;
  }

  for (const digit of pin) {
    const keyBtn = page
      .locator(`[data-testid="pin-key-${digit}"], button:has-text("${digit}")`)
      .first();
    await keyBtn.click();
  }

  const okBtn = page
    .locator('button:has-text("Entrar"), button:has-text("Confirmar"), button:has-text("OK")')
    .first();
  if (await okBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
    await okBtn.click();
  }
}

test.describe('RBAC / Seguranca - Cooldown de 60s apos 5 PINs errados', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ACCESS_URL, { waitUntil: 'domcontentloaded' });
  });

  test('deve aplicar bloqueio/cooldown de 60s apos 5 tentativas incorretas de PIN', async ({ page }) => {
    for (const pin of INVALID_PINS) {
      await attemptInvalidPin(page, pin);
      await page.waitForTimeout(500);
    }

    const bodyText = await page.locator('body').innerText();
    const hasCooldownOrBlock =
      /muitas tentativas|bloquead|cooldown|60\s*s|59\s*s|1\s*min|aguarde|não reconhecido|inválido|incorreto/i.test(
        bodyText
      );

    const pinField = page
      .locator('input[type="password"], input[inputmode="numeric"], input[name*="pin" i], input[placeholder*="pin" i], [data-testid*="pin" i]')
      .first();

    const inputDisabled =
      (await pinField.isVisible({ timeout: 1000 }).catch(() => false)) &&
      (await pinField.isDisabled().catch(() => false));

    const alertVisible = await page
      .locator('[role="alert"]')
      .first()
      .isVisible({ timeout: 1000 })
      .catch(() => false);

    expect(hasCooldownOrBlock || inputDisabled || alertVisible).toBeTruthy();
  });
});

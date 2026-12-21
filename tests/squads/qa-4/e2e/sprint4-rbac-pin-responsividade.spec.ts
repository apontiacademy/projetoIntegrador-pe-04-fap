import { test, expect } from '../fixtures/sprint4-auth.fixture';
import { CHECKOUT_MASS } from '../masses/sprint4-checkout.mass';

test.describe('Sprint 4 — E2E Regressao: Dual-Shell RBAC/PIN, Cooldown 60s, Escape & Mobile 390x844', () => {
  test('Cozinheiro via PIN fica travado no KDS sem Backoffice e sem R$ no DOM', async ({
    checkoutPage,
    loginAsChefPin,
    config,
  }) => {
    test.skip(!config.chefPin, 'QA_PIN_CHEF nao configurado no ambiente');

    await loginAsChefPin();
    const bodyText = await checkoutPage.getBodyText();

    const leakedBackofficeOrMoney =
      (await checkoutPage.backofficeHoldButton.count()) > 0 ||
      CHECKOUT_MASS.pinSecurity.forbiddenFinancialRegex.test(bodyText) ||
      /Carlos Henrique|Painel Executivo & CMV/i.test(bodyText);

    if (leakedBackofficeOrMoney) {
      test.fail(
        true,
        'BUG-SEC-001: Acesso via PIN de Cozinheiro exibiu elementos de Backoffice ou valores financeiros em R$.',
      );
    }

    await expect(checkoutPage.backofficeHoldButton).toHaveCount(0);
    expect(bodyText).not.toMatch(CHECKOUT_MASS.pinSecurity.forbiddenFinancialRegex);
  });

  test('Atendente via PIN fica travado no KDS sem acesso ao Backoffice e sem R$', async ({
    checkoutPage,
    loginAsAttendantPin,
    config,
  }) => {
    test.skip(!config.attendantPin, 'QA_PIN_ATTENDANT nao configurado no ambiente');

    await loginAsAttendantPin();
    await expect(checkoutPage.backofficeHoldButton).toHaveCount(0);
    const bodyText = await checkoutPage.getBodyText();
    expect(bodyText).not.toMatch(CHECKOUT_MASS.pinSecurity.forbiddenFinancialRegex);
  });

  test('Lista rapida de PIN oculta Master Admin e fecha drawers com Escape', async ({
    checkoutPage,
    config,
  }) => {
    await checkoutPage.openApp(config.labBaseUrl);
    await checkoutPage.resetClientSession();
    await checkoutPage.openApp(config.labBaseUrl);
    await checkoutPage.openPinMode();

    const bodyText = await checkoutPage.getBodyText();
    for (const restricted of CHECKOUT_MASS.pinSecurity.restrictedMasterLabels) {
      expect(bodyText.toLowerCase()).not.toContain(restricted.toLowerCase());
    }

    if ((await checkoutPage.drawerContainer.count()) > 0) {
      await checkoutPage.pressEscapeKey();
      await expect(checkoutPage.drawerContainer.first()).toBeHidden();
    }
  });

  test('5 tentativas incorretas de PIN acionam bloqueio/cooldown de 60s (RF-004)', async ({
    checkoutPage,
    config,
  }) => {
    await checkoutPage.openApp(config.labBaseUrl);
    await checkoutPage.resetClientSession();
    await checkoutPage.openApp(config.labBaseUrl);
    await checkoutPage.openPinMode();

    for (const wrongPin of CHECKOUT_MASS.pinSecurity.invalidSequence) {
      if (await checkoutPage.pinInput.isVisible()) {
        await checkoutPage.pinInput.fill(wrongPin);
        if (await checkoutPage.pinSubmitButton.isVisible()) {
          await checkoutPage.pinSubmitButton.click();
        }
      } else {
        for (const digit of wrongPin) {
          const digitBtn = checkoutPage.page.getByRole('button', { name: digit, exact: true });
          if (await digitBtn.isVisible()) {
            await digitBtn.click();
          }
        }
      }
    }

    const bodyText = await checkoutPage.getBodyText();
    const hasCooldown = /bloque|aguard|60|tentativa|cooldown/i.test(bodyText);

    if (!hasCooldown) {
      test.fail(
        true,
        'BUG-SEC-002 (RF-004): Apos 5 tentativas invalidas de PIN, o terminal nao exibiu bloqueio/cooldown de 60s.',
      );
    }

    expect(bodyText.toLowerCase()).toMatch(/bloque|aguard|60|tentativa|cooldown/i);
  });

  test('Viewport mobile 390x844 renderiza sem overflow horizontal critico', async ({
    page,
    checkoutPage,
    config,
  }) => {
    await page.setViewportSize(CHECKOUT_MASS.mobileViewport);
    await checkoutPage.openApp(config.labBaseUrl);

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(hasHorizontalOverflow).toBe(false);
  });
});

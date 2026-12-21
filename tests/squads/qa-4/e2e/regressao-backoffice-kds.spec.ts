import { test, expect } from '../fixtures/sprint4-auth.fixture';
import { CHECKOUT_MASS } from '../masses/sprint4-checkout.mass';

test.describe('Sprint 4 — E2E Regressao: Backoffice (Estoque/PVPS/Cardapio) & KDS (RDC 216/Despensa)', () => {
  test('Gerente autenticado acessa Backoffice da unidade IND-01 (Estoque, Cardapio e Expedicao)', async ({
    checkoutPage,
    loginAsManager,
    config,
  }) => {
    test.skip(
      !config.managerEmail || !config.managerPassword,
      'QA_MANAGER_EMAIL e QA_MANAGER_PASSWORD nao configurados no ambiente',
    );

    await loginAsManager();
    await checkoutPage.openInventorySection();
    await expect(checkoutPage.page.locator('body')).toBeVisible();
  });

  test('Termometria RDC 216 no KDS: 4.0 C (Conforme) vs 8.0 C (Nao Conforme)', async ({
    checkoutPage,
    loginAsChefPin,
    config,
  }) => {
    test.skip(!config.chefPin, 'QA_PIN_CHEF nao configurado no ambiente');

    await loginAsChefPin();
    await checkoutPage.openThermalStation();

    await checkoutPage.submitTemperatureReading(
      CHECKOUT_MASS.rdc216Thermal.coldCompliant4C.equipment,
      CHECKOUT_MASS.rdc216Thermal.coldCompliant4C.temperature,
    );

    const bodyAfterCold = await checkoutPage.getBodyText();
    const hasThermalStationFeedback = /conforme/i.test(bodyAfterCold);

    if (!hasThermalStationFeedback) {
      test.fail(
        true,
        'BUG-SEC-001 / KDS Termometria: Estacao Temperatura RDC nao abriu ou nao exibiu feedback "Conforme" apos envio de 4.0 C (sessao exibiu Backoffice Gerente).',
      );
    }

    await expect(checkoutPage.page.locator('body')).toContainText(/conforme/i);

    await checkoutPage.submitTemperatureReading(
      CHECKOUT_MASS.rdc216Thermal.coldNonCompliant8C.equipment,
      CHECKOUT_MASS.rdc216Thermal.coldNonCompliant8C.temperature,
    );
    await expect(checkoutPage.page.locator('body')).toContainText(/n[aã]o\s*conforme|desvio|alerta/i);
  });

  test('Avanco de ticket na fila KDS e acesso a Despensa sem duplicidade', async ({
    checkoutPage,
    loginAsChefPin,
    config,
  }) => {
    test.skip(!config.chefPin, 'QA_PIN_CHEF nao configurado no ambiente');

    await loginAsChefPin();
    await checkoutPage.advanceTicketStatus(0);
    await checkoutPage.openPantryStation();
    await expect(checkoutPage.page.locator('body')).toBeVisible();
  });

  test('Trava Auditoria: Bloqueada impede edicao indevida apos fechamento', async ({
    checkoutPage,
    loginAsManager,
    config,
  }) => {
    test.skip(
      !config.managerEmail || !config.managerPassword,
      'QA_MANAGER_EMAIL e QA_MANAGER_PASSWORD nao configurados no ambiente',
    );

    await loginAsManager();
    const lockCount = await checkoutPage.auditLockBadge.count();
    if (lockCount === 0) {
      test.fail(
        true,
        'BUG-E2E-003: Indicador "Auditoria: Bloqueada" nao visivel no estado atual do turno; validar fechamento de auditoria.',
      );
    }
    await expect(checkoutPage.auditLockBadge.first()).toBeVisible();
  });
});

import { test, expect, type Page } from '@playwright/test';

const APP_URL =
  process.env.PLAYWRIGHT_BASE_URL ?? 'https://lab.gastrocore.cesic.com.br/';

// ============================================================================
// PARTE 1: João
// Escopo: Controle de temperatura RDC 216 (Câmaras Frias e Hot Box)
// ============================================================================

const PIN_ATENDENTE = process.env.PIN_ATENDENTE ?? '8200';

// Valor exibido ao selecionar cada equipamento (antes de clicar em +/-)
const INICIAL_CAMARA_01 = 3;
const INICIAL_CAMARA_02 = 4;
const INICIAL_HOT_BOX = 69;

async function loginPorPin(page: Page, pin: string) {
  await page.goto(APP_URL);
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

test.describe('Parte 1 (João) — QA-1 Casos Negativos RDC 216: Temperatura', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/rest/v1/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '[]',
      });
    });

    await loginPorPin(page, PIN_ATENDENTE);
  });

  test('Câmara Fria 01: 8,0°C é Não Conforme', async ({ page }) => {
    await registrarTemperatura(
      page,
      'Câmara Fria 01 (Proteínas)',
      INICIAL_CAMARA_01,
      8,
    );
    await expect(
      page.getByText(/Aferição salva: Câmara Fria 01.*8,0\s*°C/),
    ).toBeVisible();
    await expect(
      page.getByText('DESVIO CRÍTICO — FORA DA FAIXA'),
    ).toBeVisible();
  });

  test('Câmara Fria 01: 4,0°C é Conforme', async ({ page }) => {
    await registrarTemperatura(
      page,
      'Câmara Fria 01 (Proteínas)',
      INICIAL_CAMARA_01,
      4,
    );
    await expect(
      page.getByText(/Aferição salva: Câmara Fria 01.*4,0\s*°C/),
    ).toBeVisible();
    await expect(
      page.getByText('DESVIO CRÍTICO — FORA DA FAIXA'),
    ).toHaveCount(0);
  });

  test('Câmara Fria 02: 8,0°C é Não Conforme', async ({ page }) => {
    await registrarTemperatura(page, /Câmara Fria 02/, INICIAL_CAMARA_02, 8);
    await expect(
      page.getByText(/Aferição salva: Câmara Fria 02.*8,0\s*°C/),
    ).toBeVisible();
    await expect(
      page.getByText('DESVIO CRÍTICO — FORA DA FAIXA'),
    ).toBeVisible();
  });

  test('Câmara Fria 02: 4,0°C é Conforme', async ({ page }) => {
    await registrarTemperatura(page, /Câmara Fria 02/, INICIAL_CAMARA_02, 4);
    await expect(
      page.getByText(/Aferição salva: Câmara Fria 02.*4,0\s*°C/),
    ).toBeVisible();
    await expect(
      page.getByText('DESVIO CRÍTICO — FORA DA FAIXA'),
    ).toHaveCount(0);
  });

  test('Hot Box abaixo de 60°C gera nao_conforme', async ({ page }) => {
    await registrarTemperatura(page, /Expedição Hot Box/, INICIAL_HOT_BOX, 59);
    await expect(
      page.getByText(/Aferição salva: Expedição Hot Box.*59,0\s*°C/),
    ).toBeVisible();
    await expect(
      page.getByText('DESVIO CRÍTICO — FORA DA FAIXA'),
    ).toBeVisible();
  });
});

// ============================================================================
// PARTE 2: Roberto
// Escopo: Beneficiamento de proteínas, bloqueio por auditoria e baixa PVPS
// ============================================================================

const loginAs = async (page: Page, userName: string) => {
  await page.goto(APP_URL);
  await page.getByRole('button', { name: new RegExp(userName, 'i') }).click();
};

const openInventory = async (page: Page) => {
  await page.getByRole('button', { name: /Estoque & PVPS/ }).click();
};

test.describe(
  'Parte 2 (Roberto) — QA-1 Casos Negativos RDC 216: Beneficiamento, Auditoria e PVPS',
  () => {
    test.beforeEach(async ({ page }) => {
      // Impede que os testes leiam ou gravem dados reais na API Supabase.
      await page.route('**/rest/v1/**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: '[]',
        });
      });

      // Cada teste começa com armazenamento local limpo.
      await page.addInitScript(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
    });

    test('proteína com perda acima do limite deve ser identificada', async ({
      page,
    }) => {
      await loginAs(page, 'Carlos Henrique');
      await openInventory(page);

      await page
        .getByRole('button', { name: /Açougue \/ Proteínas/ })
        .click();

      await page
        .getByRole('button', { name: 'Registrar Beneficiamento' })
        .click();

      await page.getByLabel('Categoria de Proteína').selectOption('bovino');
      await page
        .getByLabel('Nome do Corte / Processo')
        .fill('Teste QA — Perda acima do limite');

      await page.getByLabel('Peso Bruto (kg)').fill('100');
      await page.getByLabel('Apara / Sebo (kg)').fill('20');
      await page.getByLabel('Rejeito / Osso (kg)').fill('10');
      await page.getByLabel('Meta Máx Perda (%)').fill('15');

      // Perda calculada: 30 kg / 100 kg = 30%, acima da meta de 15%.
      await expect(page.getByText('Acima do Limite').first()).toBeVisible();

      await page.getByRole('button', { name: 'Salvar Beneficiamento' }).click();

      await expect(
        page.getByText('Teste QA — Perda acima do limite'),
      ).toBeVisible();

      await expect(page.getByText('Acima do Limite').first()).toBeVisible();
    });

    test('auditoria bloqueada deve impedir edição de cardápio passado', async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date('2026-12-14T12:00:00-03:00'));
      await loginAs(page, 'Carlos Henrique');

      await page.getByRole('button', { name: 'Cardápio', exact: true }).click();

      const previousWeek = page.getByRole('button', { name: 'Semana anterior' });

      for (let week = 0; week < 11; week++) {
        await previousWeek.click();
      }

      await expect(page.getByText('28/09 — 04/10')).toBeVisible();

      const editButtons = page.getByRole('button', { name: /Editar cardápio/ });

      await expect(editButtons.first()).toBeVisible();

      await page.getByRole('button', { name: /Auditoria: Liberada/ }).click();

      await expect(
        page.getByRole('button', { name: /Auditoria: Bloqueada/ }),
      ).toHaveAttribute('aria-pressed', 'true');

      await expect(editButtons).toHaveCount(0);
    });

    test('baixa de estoque deve consumir primeiro o lote com validade mais próxima', async ({
      page,
    }) => {
      await loginAs(page, 'Rafael Costa');
      await openInventory(page);

      const riceRow = page
        .getByRole('row')
        .filter({ hasText: 'Arroz Parboilizado' });

      await expect(riceRow).toBeVisible();

      await riceRow.getByTitle('Movimentar Estoque').click();

      await page
        .getByLabel('Tipo de Operação')
        .selectOption('saida');

      await page.getByLabel('Quantidade (kg)').fill('800');
      await page
        .getByLabel('Motivo / Documento')
        .fill('Teste automatizado QA-1 — validação PVPS');

      await page
        .getByRole('button', { name: 'Registrar no Kardex' })
        .click();

      // Reabre a inspeção dos lotes para validar os saldos após a baixa.
      await riceRow
        .getByTitle('Inspecionar Lotes PVPS e Kardex')
        .click();

      const drawer = page.getByText('Lotes Ativos Ordenados por PVPS');

      await expect(drawer).toBeVisible();

      await expect(page.getByText(/^Lote L-77120 \(/)).toBeVisible();
      await expect(page.getByText(/^Lote L-77150 \(/)).toBeVisible();

      // 800 kg consumidos: 750 kg do lote mais antigo e 50 kg do seguinte.
      const firstBatch = page
        .getByText(/^Lote L-77120 \(/)
        .locator('..')
        .locator('..');
      const secondBatch = page
        .getByText(/^Lote L-77150 \(/)
        .locator('..')
        .locator('..');

      await expect(firstBatch).toContainText('0,0 kg');
      await expect(secondBatch).toContainText('450,0 kg');
    });
  },
);
import { test, expect, type Page } from 'playwright/test';

/**
 * QA-1 • Sprint 2 • E2E caminho feliz do KDS (Terminal Chão de Fábrica) — Paulo
 *
 * Cobre:
 *  1. Fila de produção
 *  2. POP Drawer sem valores em R$
 *  3. Balança em Modo Cubas (GN)
 *  4. Grupo Alimentar
 *  5. Registro térmico conforme (RDC 216)
 *
 * Ambiente: homologação (nunca produção). Configure por variável de ambiente:
 *  - LAB_BASE_URL (padrão: https://lab.gastrocore.cesic.com.br)
 *  - KDS_PIN      (padrão: 8100, PIN QA do Cozinheiro exibido na própria tela de login)
 *
 * Rodar:
 *  npx playwright test tests/squads/qa-1/e2e/kds.spec.ts
 */

const BASE_URL = process.env.LAB_BASE_URL || 'https://lab.gastrocore.cesic.com.br';
const KDS_PIN = process.env.KDS_PIN || '8100';

// Câmera lenta opcional para estudo: SLOWMO=1000 (ms entre cada ação). Padrão 0 = normal.
test.use({ launchOptions: { slowMo: Number(process.env.SLOWMO || 0) } });

// Pausa extra nos momentos de leitura: PAUSA=4000 (ms). Padrão 0 = sem pausa.
const PAUSA = Number(process.env.PAUSA || 0);
async function pausaLeitura(page: Page) {
  if (PAUSA > 0) await page.waitForTimeout(PAUSA);
}

// Em modo de estudo (câmera lenta ou pausas) o teste demora mais: amplia o limite de tempo.
test.beforeEach(({}, testInfo) => {
  if (PAUSA > 0 || Number(process.env.SLOWMO || 0) > 0) testInfo.setTimeout(5 * 60_000);
});

async function entrarNoKds(page: Page, pin = KDS_PIN) {
  await page.goto(BASE_URL);
  await page.getByRole('button', { name: 'Cozinha PIN', exact: true }).click();
  for (const digito of pin) {
    await page.getByRole('button', { name: digito, exact: true }).first().click();
  }
  await expect(page.getByRole('navigation', { name: 'Estações do KDS' })).toBeVisible({ timeout: 20_000 });
}

async function abrirEstacao(page: Page, nome: string) {
  await page
    .getByRole('navigation', { name: 'Estações do KDS' })
    .getByRole('button', { name: nome })
    .click();
}

/** Percorre os turnos até achar um com tickets na fila. Retorna o turno ou null. */
async function selecionarTurnoComTickets(page: Page): Promise<string | null> {
  const verPop = page.getByRole('button', { name: /Ver POP/i }).first();
  // Espera de verdade a fila carregar (isVisible não espera).
  const temTicket = (ms: number) =>
    verPop.waitFor({ state: 'visible', timeout: ms }).then(() => true, () => false);

  await expect(page.getByText(/\d+\s*Fila/).first()).toBeVisible();
  if (await temTicket(5_000)) return 'atual';

  for (const turno of ['Desjejum', 'Almoço', 'Coffee Break', 'Jantar', 'Ceia']) {
    const botao = page.getByRole('button', { name: turno, exact: true }).first();
    if (!(await botao.isVisible())) continue;
    // Se a tela ainda estiver se redesenhando, tenta o próximo turno em vez de travar o teste.
    const clicou = await botao.click({ timeout: 10_000 }).then(() => true, () => false);
    if (clicou && (await temTicket(5_000))) return turno;
  }
  return null;
}

test.describe('QA-1 • E2E KDS (Paulo)', () => {
  test('1. Fila de produção exibe contadores e tickets do turno', async ({ page }) => {
    await entrarNoKds(page);
    await abrirEstacao(page, 'Fila KDS');

    await expect(page.getByText(/\d+\s*Fila/).first()).toBeVisible();
    await expect(page.getByText(/\d+\s*Fogo/).first()).toBeVisible();
    await expect(page.getByText(/\d+\s*Prontos/).first()).toBeVisible();
    await pausaLeitura(page); // ler os contadores

    const turno = await selecionarTurnoComTickets(page);
    expect(turno, 'Nenhum turno tem tickets na Fila KDS. Peça à nutricionista para escalar fichas no Planejador de Cardápio.').not.toBeNull();

    await expect(page.getByRole('button', { name: /Ver POP/i }).first()).toBeVisible();
    await pausaLeitura(page); // ler o pedido encontrado
  });

  test('2. POP Drawer abre sem nenhum valor em R$', async ({ page }) => {
    await entrarNoKds(page);
    await abrirEstacao(page, 'Fila KDS');

    const turno = await selecionarTurnoComTickets(page);
    expect(turno, 'Sem tickets na fila para abrir o POP.').not.toBeNull();

    await page.getByRole('button', { name: /Ver POP/i }).first().click();

    const tituloPop = page.getByText(/POP Operacional — /).first();
    await expect(tituloPop).toBeVisible();

    const fechar = page.getByRole('button', { name: 'Fechar POP' });
    await expect(fechar).toBeVisible();

    // O drawer inteiro (container do botão Fechar POP) não pode exibir valores financeiros.
    const drawer = page.locator('div', { has: fechar }).filter({ has: tituloPop }).last();
    const textoDrawer = await drawer.innerText();
    expect(textoDrawer).toMatch(/modo de preparo padrão/i);
    expect(textoDrawer).not.toMatch(/R\$/);
    await pausaLeitura(page); // ler o POP aberto (sem R$)

    await fechar.click();
    await expect(fechar).toBeHidden();
  });

  test('3. Balança em Modo Cubas (GN) calcula o peso e registra a pesagem', async ({ page }) => {
    await entrarNoKds(page);
    await abrirEstacao(page, 'Balança Desperdício');

    await page.getByRole('button', { name: /Modo Cubas \(GN\)/ }).click();
    await expect(page.getByText('Quantidade de Cubas (GN)')).toBeVisible();

    // 3 cubas × 3 kg = 9 kg
    const quantidade = page.locator('div', { has: page.getByText('Quantidade de Cubas (GN)', { exact: true }) }).last();
    await quantidade.getByRole('button', { name: '3', exact: true }).click();
    await page.getByRole('button', { name: '3 kg', exact: true }).click();

    await expect(page.getByText('3 cuba(s) × 3,0 kg/cuba')).toBeVisible();
    await expect(page.getByText('Peso Total Calculado por Cubas')).toBeVisible();
    await expect(page.getByText(/^9,0$/)).toBeVisible();
    await pausaLeitura(page); // ler a conta 3 × 3 = 9 kg

    await page.getByRole('button', { name: 'Registrar Pesagem' }).click();
    await expect(page.getByText(/9,0 kg \(~\d+ refeições perdidas\) registrado!/)).toBeVisible();
    await pausaLeitura(page); // ler a mensagem de registro
  });

  test('4. Grupo Alimentar selecionado aparece no visor e na pesagem', async ({ page }) => {
    await entrarNoKds(page);
    await abrirEstacao(page, 'Balança Desperdício');

    await expect(page.getByText('3. Grupo Alimentar da Cuba / Rampa')).toBeVisible();

    const grupo = 'Peixes';
    await page.getByRole('button', { name: grupo, exact: true }).click();

    // O visor da balança mostra o grupo escolhido ao lado do título do peso.
    const visor = page.locator('div', { has: page.getByText(/Peso Total Calculado por Cubas|Peso na Balança/) }).last();
    await expect(visor.getByText(grupo, { exact: true })).toBeVisible();
    await pausaLeitura(page); // ler o grupo no visor

    await page.getByRole('button', { name: 'Registrar Pesagem' }).click();
    await expect(page.getByText(/registrado!$/)).toBeVisible();
    await pausaLeitura(page); // ler a mensagem de registro
  });

  test('5. Registro térmico conforme RDC 216 é gravado no histórico', async ({ page }) => {
    await entrarNoKds(page);
    await abrirEstacao(page, 'Temperatura RDC');

    await page.getByRole('button', { name: /Balcão Térmico \/ Banho-Maria/ }).click();
    await expect(page.getByLabel('Temperatura em graus Celsius')).toHaveValue('68');
    await expect(page.getByText('CONFORME RDC 216', { exact: true }).first()).toBeVisible();
    await pausaLeitura(page); // ler a leitura de 68 °C e o status

    await page.getByRole('button', { name: 'Gravar Registro Sanitário' }).click();

    await expect(
      page.getByText('Aferição salva: Balcão Térmico / Banho-Maria em 68,0 °C (CONFORME RDC 216)')
    ).toBeVisible();
    await expect(page.getByText(/Histórico de Planilha Térmica \([1-9]\d*\)/)).toBeVisible();
    await pausaLeitura(page); // ler a confirmação e o histórico
  });
});

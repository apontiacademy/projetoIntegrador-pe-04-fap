import { expect, test } from 'playwright/test';
import { LoginPage } from './anthony-backoffice-e2e/pages/login.page';

const adminEmail = 'admin@gastrolab.com.br';
const adminPassword = process.env.E2E_ADMIN_PASSWORD;

test.describe('Sprint 2 — Backoffice Admin Lab', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!adminPassword, 'Defina E2E_ADMIN_PASSWORD no .env.local do QA-5.');

    const login = new LoginPage(page);
    await login.abrir();
    await login.entrar(adminEmail, adminPassword!);
    await expect(login.botaoEntrar).toBeHidden();
    await expect(page.getByRole('navigation').first()).toBeVisible();
  });

  test('cria Ficha Técnica e consulta a Explosão de Compras semanal', async ({ page }) => {
    const titulo = `QA5-HAPPY-${Date.now()} Frango ao forno`;
    await page.getByRole('button', { name: 'Fichas Técnicas', exact: true }).click();
    await page.getByRole('button', { name: 'Nova Ficha Técnica', exact: true }).click();

    const formulario = page.getByRole('dialog', { name: 'Nova Ficha Técnica' });
    await formulario.getByLabel('Título da Preparação').fill(titulo);
    await formulario.getByLabel('Categoria').selectOption('principal');
    await formulario
      .getByPlaceholder('Descreva as etapas térmicas e de pré-preparo...')
      .fill('Assar até atingir temperatura segura no centro do alimento.');
    await formulario.getByRole('button', { name: 'Criar Ficha Técnica', exact: true }).click();
    await expect(page.getByText(titulo, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Cardápio & Compras', exact: true }).click();
    await page.getByRole('button', { name: /^Explosão \(/ }).click();
    await expect(
      page.getByRole('heading', { name: 'Explosão de Insumos & Requisição Semanal (FC x PAX)' })
    ).toBeVisible();
  });

  test('cria, libera e registra devolução de uma Requisição D-1 no Kardex', async ({ page }) => {
    const justificativa = `QA5 D-1 happy path ${Date.now()}`;
    await page.getByRole('navigation').getByRole('button', { name: /^Estoque & PVPS/ }).click();
    await page.getByRole('button', { name: /^Requisições D-1 \(/ }).click();
    await page.getByRole('button', { name: 'Transferência / Compra', exact: true }).click();

    const formulario = page.getByRole('dialog', {
      name: 'Nova Transferência ou Solicitação de Compra',
    });
    await formulario.getByLabel('Tipo de Ordem').selectOption('requisicao_d1');
    await formulario.getByLabel('Quantidade Solicitada').fill('2');
    await formulario.getByLabel('Observações / Justificativa').fill(justificativa);
    await formulario.getByRole('button', { name: 'Registrar Ordem', exact: true }).click();

    const requisicao = page.getByText(justificativa, { exact: true }).locator('xpath=../..');
    await expect(requisicao).toBeVisible();
    await requisicao.getByRole('button', { name: 'Liberar / Separar D-1', exact: true }).click();
    await expect(requisicao.getByText('Separada / Em Turno', { exact: true })).toBeVisible();

    await requisicao.getByRole('button', { name: 'Registrar Devolução', exact: true }).click();
    const devolucao = page.getByRole('dialog', { name: /Devolução ao Estoque/ });
    await devolucao.getByLabel(/Devolvido \(/).fill('1');
    await devolucao
      .getByRole('button', { name: 'Confirmar Devolução no Kardex', exact: true })
      .click();
    await expect(requisicao.getByText('Parcial c/ Devolução', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: /^Kardex \(/ }).click();
    await expect(page.getByText(/Devolução de Sobra do Dia/).last()).toBeVisible();
  });

  test('registra beneficiamento de proteína no Açougue', async ({ page }) => {
    const corte = `QA5 Beneficiamento ${Date.now()}`;
    await page.getByRole('navigation').getByRole('button', { name: /^Estoque & PVPS/ }).click();
    await page.getByRole('button', { name: /^Açougue \/ Proteínas \(/ }).click();
    await page.getByRole('button', { name: 'Registrar Beneficiamento', exact: true }).click();

    const formulario = page.getByRole('dialog', { name: 'Registrar Beneficiamento no Açougue' });
    await formulario.getByLabel('Categoria de Proteína').selectOption('bovino');
    await formulario.getByLabel('Nome do Corte / Processo').fill(corte);
    await formulario.getByLabel('Peso Bruto (kg)').fill('10');
    await formulario.getByLabel('Pós-Degelo (opc.)').fill('9');
    await formulario.getByLabel('Apara / Sebo (kg)').fill('0.2');
    await formulario.getByLabel('Rejeito / Osso (kg)').fill('0.3');
    await formulario.getByRole('button', { name: 'Salvar Beneficiamento', exact: true }).click();

    const registro = page.getByRole('row').filter({ hasText: corte });
    await expect(registro).toContainText('1.18');
    await expect(registro).toContainText('OK na Meta');
  });

  test('importa XML de NF-e e audita a entrada no Kardex', async ({ page }) => {
    const invoiceNumber = `${Date.now()}`.slice(-8);
    const ingredientName = `QA5 Carne NF-e ${invoiceNumber}`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <nfeProc xmlns="http://www.portalfiscal.inf.br/nfe">
        <NFe><infNFe Id="NFe35261200000000000000550010000000011234567890">
          <ide><nNF>${invoiceNumber}</nNF><dhEmi>2026-12-14T10:00:00-03:00</dhEmi></ide>
          <emit><CNPJ>12345678000190</CNPJ><xNome>Fornecedor QA5</xNome></emit>
          <det nItem="1"><prod><cProd>QA5-01</cProd><xProd>${ingredientName}</xProd>
            <uCom>KG</uCom><qCom>12.0000</qCom><vUnCom>25.00</vUnCom><vProd>300.00</vProd>
            <rastro><nLote>QA5-${invoiceNumber}</nLote><qLote>12.000</qLote><dVal>2027-06-14</dVal></rastro>
          </prod></det>
        </infNFe></NFe>
      </nfeProc>`;

    await page.getByRole('navigation').getByRole('button', { name: /^Estoque & PVPS/ }).click();
    await page.getByRole('button', { name: 'Importar', exact: true }).click();

    const modal = page.getByRole('dialog', { name: 'Importação de insumos & XML NF-e' });
    await modal.locator('input[type="file"]').setInputFiles({
      name: `qa5-nfe-${invoiceNumber}.xml`,
      mimeType: 'application/xml',
      buffer: Buffer.from(xml),
    });
    await expect(modal.getByText(ingredientName, { exact: true })).toBeVisible();
    await expect(modal.getByText(`NF-e #${invoiceNumber} • Fornecedor QA5`)).toBeVisible();
    await modal.getByRole('button', { name: /^Importar 1 insumos$/ }).click();

    await expect(modal).toBeHidden();
    await page.getByRole('button', { name: /^Kardex \(/ }).click();
    await page.getByPlaceholder('Buscar no Kardex...').fill(invoiceNumber);
    await expect(page.getByText(`Entrada de Compra / NF-e (${invoiceNumber})`)).toBeVisible();
    await expect(page.getByText(ingredientName, { exact: true }).last()).toBeVisible();
  });
});

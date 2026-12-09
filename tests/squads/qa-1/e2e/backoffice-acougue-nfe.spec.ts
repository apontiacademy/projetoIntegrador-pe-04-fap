import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BASE_URL = 'https://lab.gastrocore.cesic.com.br/';

const USUARIO = {
  email: process.env.E2E_EMAIL ?? 'estoque@gastrolab.com.br',
  senha: process.env.E2E_SENHA ?? 'LabEstoque#2026',
};

const XML_NFE = path.join(__dirname, 'fixtures', 'nfe-teste.xml');

async function abrirAba(page: Page, nome: RegExp) {
  await page.getByText(nome).first().click();
  await expect(page.getByText(nome).first()).toBeVisible();
}

test.describe('Backoffice: Açougue e Notas Fiscais', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByPlaceholder('nome@empresa.com.br').fill(USUARIO.email);
    await page.locator('input[type="password"]').fill(USUARIO.senha);
    await page.getByRole('button', { name: /Entrar no Sistema/i }).click();

    await expect(page.getByText('Estoque & Lotes PVPS').first()).toBeVisible();
  });

  test('Açougue: conferir painel, tabela e filtros', async ({ page }) => {
    await abrirAba(page, /Açougue \/ Proteínas/i);

    await test.step('Indicadores do painel', async () => {
      await expect(page.getByText(/Bruto beneficiado/i)).toBeVisible();
      await expect(page.getByText(/Peso limpo rendido/i)).toBeVisible();
      await expect(page.getByText(/Perda \+ Degelo \+ Apara/i)).toBeVisible();
      await expect(page.getByText(/Lotes fora da meta/i)).toBeVisible();
    });

    await test.step('Colunas da tabela', async () => {
      for (const coluna of ['Data / Unidade', 'Corte / Proteína', 'Bruto', 'Degelo', 'Apara + Rej.', 'Limpo', '% Perda', 'FC Real', 'Status']) {
        await expect(page.getByText(coluna, { exact: true }).first()).toBeVisible();
      }
    });

    // Linhas de dados = linhas que têm um selo de status (não depende dos nomes dos cortes)
    const linhas = page.getByRole('row').filter({ hasText: /OK na Meta|Acima do Limite/ });

    await test.step('Há registros com status', async () => {
      await expect(linhas.first()).toBeVisible();
      expect(await linhas.count()).toBeGreaterThan(0);
    });

    let total = 0;
    await test.step('Contador da aba confere com a tabela', async () => {
      total = await lerContador(page, /Açougue \/ Proteínas \(\d+\)/);
      await expect(linhas).toHaveCount(total);
    });

    await test.step('Filtro por categoria', async () => {
      await page.getByRole('button', { name: /^Bovino$/ }).click();
      await expect(linhas.filter({ hasNotText: 'Bovino' })).toHaveCount(0);

      await page.getByRole('button', { name: /^Aves \/ Frango$/ }).click();
      await expect(linhas.filter({ hasNotText: 'Aves / Frango' })).toHaveCount(0);

      await page.getByRole('button', { name: /^Todas/ }).click();
      await expect(linhas).toHaveCount(total);
    });
  });

  // ---- Modal "Registrar Beneficiamento no Açougue" ----

  async function lerContador(page: Page, nome: RegExp) {
    const texto = await page.getByRole('button', { name: nome }).first().innerText();
    return Number(texto.match(/\((\d+)\)/)![1]);
  }

  async function abrirModalBeneficiamento(page: Page) {
    await abrirAba(page, /Açougue \/ Proteínas/i);
    await page.getByRole('button', { name: 'Registrar Beneficiamento' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Registrar Beneficiamento no Açougue')).toBeVisible();
    return dialog;
  }

  async function preencherBeneficiamento(
    dialog: Locator,
    d: { bruto: string; apara: string; rejeito: string; meta: string; nome?: string },
  ) {
    await dialog.getByLabel('Unidade Operacional').selectOption('unit-industrial');
    await dialog.getByLabel('Categoria de Proteína').selectOption('bovino');

    // Os values dos insumos mudam (ing-1, ing-nfe-...), então escolhe pelo texto
    const insumo = dialog.getByLabel(/Vincular Insumo do Estoque/);
    const valor = await insumo.locator('option', { hasText: /Patinho bovino moido/i }).first().getAttribute('value');
    expect(valor, 'Insumo "Patinho bovino moido" não encontrado no select').toBeTruthy();
    await insumo.selectOption(valor!);

    // Ao vincular o insumo o nome do corte é preenchido automaticamente
    const nome = dialog.getByRole('textbox', { name: 'Nome do Corte / Processo' });
    await expect(nome).toHaveValue(/Patinho bovino moido/i);
    if (d.nome) await nome.fill(d.nome);

    await dialog.getByRole('spinbutton', { name: 'Peso Bruto (kg)' }).fill(d.bruto);
    await dialog.getByRole('spinbutton', { name: 'Apara / Sebo (kg)' }).fill(d.apara);
    await dialog.getByRole('spinbutton', { name: 'Rejeito / Osso (kg)' }).fill(d.rejeito);
    await dialog.getByRole('spinbutton', { name: 'Meta Máx Perda (%)' }).fill(d.meta);
  }

  test('Açougue: cálculo em tempo real e cancelar', async ({ page }) => {
    const antes = await (async () => {
      await abrirAba(page, /Açougue \/ Proteínas/i);
      return lerContador(page, /Açougue \/ Proteínas \(\d+\)/);
    })();

    const dialog = await abrirModalBeneficiamento(page);

    await preencherBeneficiamento(dialog, { bruto: '40', apara: '3.5', rejeito: '1.5', meta: '18' });

    await test.step('Painel de resultado', async () => {
      // 40 - 3,5 - 1,5 = 35 kg limpos; perda 5 kg (12,5%); FC = 40/35 = 1,14
      await expect(dialog.getByText('35,00 kg')).toBeVisible();
      await expect(dialog.getByText(/kg \(12\.5%\)/)).toBeVisible();
      await expect(dialog.getByText('1.14')).toBeVisible();
      await expect(dialog.getByText('OK na Meta')).toBeVisible();
    });

    await test.step('Texto da baixa automática acompanha o peso bruto', async () => {
      await expect(dialog.getByText(/Dar baixa automática do Peso Bruto \(40 kg\)/)).toBeVisible();
    });

    await test.step('Cancelar não grava nada', async () => {
      await dialog.getByRole('button', { name: 'Cancelar' }).click();
      await expect(dialog).toBeHidden();
      expect(await lerContador(page, /Açougue \/ Proteínas \(\d+\)/)).toBe(antes);
    });
  });

  // ---- Modal "Importação de insumos & XML NF-e" ----

  async function abrirModalImportar(page: Page) {
    await page.getByRole('button', { name: 'Importar', exact: true }).click();
    const titulo = page.getByRole('heading', { name: /Importação de insumos & XML NF-e/ });
    await expect(titulo).toBeVisible();
    return titulo;
  }

  async function anexarXml(page: Page) {
    await page.locator('input[type="file"]').setInputFiles(XML_NFE);
    await expect(page.getByText('Arquivo selecionado: nfe-teste.xml')).toBeVisible();
  }

  test('Importar: abas, orientações e modelo CSV', async ({ page }) => {
    await abrirModalImportar(page);

    await test.step('Textos de orientação', async () => {
      await expect(page.getByText(/Carregue XML de Nota Fiscal Eletrônica/)).toBeVisible();
      await expect(page.getByText('Formato padrão aceito')).toBeVisible();
      await expect(page.getByText(/Reconhecemos automaticamente colunas/)).toBeVisible();
    });

    const abaUpload = page.getByRole('tab', { name: /Upload de XML NF-e/ });
    const abaColar = page.getByRole('tab', { name: /Colar células do Excel/ });

    await test.step('Estado inicial: aba Upload e botão de importar desabilitado', async () => {
      await expect(abaUpload).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('button', { name: /Arraste XML de NF-e ou CSV/ })).toBeVisible();
      await expect(page.getByRole('button', { name: /^Importar insumos$/ })).toBeDisabled();
    });

    await test.step('Aba "Colar células do Excel / Sheets"', async () => {
      await abaColar.click();
      await expect(abaColar).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByPlaceholder(/Nome do Insumo/)).toBeVisible();
      await expect(page.getByText(/Dica: selecione várias colunas/)).toBeVisible();

      await abaUpload.click();
      await expect(abaUpload).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('button', { name: /Arraste XML de NF-e ou CSV/ })).toBeVisible();
    });

    await test.step('Baixar modelo (.CSV)', async () => {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Baixar modelo (.CSV)' }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/\.csv$/i);
    });
  });

  test('Importar: pré-visualização do XML NF-e', async ({ page }) => {
    test.skip(!fs.existsSync(XML_NFE), `Fixture ausente: ${XML_NFE}`);

    await abrirModalImportar(page);
    await anexarXml(page);

    await test.step('Dados da nota', async () => {
      await expect(page.getByText('Arquivo pronto para processamento')).toBeVisible();
      await expect(page.getByText(/NF-e #1234/)).toBeVisible();
      await expect(page.getByText(/Frigorifico Teste E2E LTDA \(CNPJ 12345678000190\)/)).toBeVisible();
      await expect(page.getByText(/Pré-visualização: 2 insumos identificados/)).toBeVisible();
    });

    // Tabela do modal (a lista de estoque atrás dele também tem os mesmos nomes)
    const tabela = page.getByRole('table').filter({
      has: page.getByRole('columnheader', { name: 'Custo unitário' }),
    });

    await test.step('Colunas da pré-visualização', async () => {
      for (const coluna of ['Insumo', 'Categoria', 'Estoque', 'Custo unitário', 'Fornecedor', 'Lote / Validade']) {
        await expect(tabela.getByRole('columnheader', { name: coluna, exact: true })).toBeVisible();
      }
    });

    await test.step('Itens lidos do XML', async () => {
      // A data de validade é gerada pelo sistema, então não é conferida
      const fraldinha = tabela.getByRole('row').filter({ hasText: 'Fraldinha Bovina Resfriada' });
      await expect(fraldinha).toContainText(/Existente|Novo/);
      await expect(fraldinha).toContainText(/carnes/i);
      await expect(fraldinha).toContainText('25 kg');
      await expect(fraldinha).toContainText('R$ 32,00');
      await expect(fraldinha).toContainText('Frigorifico Teste E2E LTDA');
      await expect(fraldinha).toContainText('NF-1234');

      const frango = tabela.getByRole('row').filter({ hasText: 'Peito de Frango Resfriado' });
      await expect(frango).toContainText(/Existente|Novo/);
      await expect(frango).toContainText(/carnes/i);
      await expect(frango).toContainText('40 kg');
      await expect(frango).toContainText('R$ 12,50');
      await expect(frango).toContainText('Frigorifico Teste E2E LTDA');
      await expect(frango).toContainText('NF-1234');
    });

    await test.step('Opção "Atualizar insumos que já existem"', async () => {
      const atualizar = page.getByRole('checkbox', { name: /Atualizar insumos que já existem/ });
      // No Playwright o padrão veio marcado; lê o estado inicial para o teste não depender disso
      const inicial = await atualizar.isChecked();
      await atualizar.setChecked(!inicial);
      await expect(atualizar).toBeChecked({ checked: !inicial });
      await atualizar.setChecked(inicial);
      await expect(atualizar).toBeChecked({ checked: inicial });
    });

    await expect(page.getByRole('button', { name: 'Importar 2 insumos' })).toBeEnabled();
  });

  test('Importar: confirmar importação do XML NF-e', async ({ page }) => {
    test.skip(!fs.existsSync(XML_NFE), `Fixture ausente: ${XML_NFE}`);

    const itensAntes = await lerContador(page, /Itens \(\d+\)/);
    const kardexAntes = await lerContador(page, /Kardex \(\d+\)/);

    const titulo = await abrirModalImportar(page);
    await anexarXml(page);
    await page.getByRole('button', { name: 'Importar 2 insumos' }).click();

    await test.step('Modal fecha e os itens estão no estoque', async () => {
      await expect(titulo).toBeHidden();
      await expect(page.getByText('Estoque & Lotes PVPS').first()).toBeVisible();
      await expect(page.getByText('Fraldinha Bovina Resfriada').first()).toBeVisible();
      await expect(page.getByText('Peito de Frango Resfriado').first()).toBeVisible();
    });

    await test.step('Registrar efeito nos contadores (ainda sem validar)', async () => {
      // TODO: validar quando soubermos o efeito esperado (mescla duplicados? soma saldo? gera Kardex?)
      const itensDepois = await lerContador(page, /Itens \(\d+\)/);
      const kardexDepois = await lerContador(page, /Kardex \(\d+\)/);
      test.info().annotations.push(
        { type: 'Itens', description: `${itensAntes} → ${itensDepois}` },
        { type: 'Kardex', description: `${kardexAntes} → ${kardexDepois}` },
      );
    });
  });

  test('Importar: cancelar não importa nada', async ({ page }) => {
    const itensAntes = await lerContador(page, /Itens \(\d+\)/);
    const kardexAntes = await lerContador(page, /Kardex \(\d+\)/);

    const titulo = await abrirModalImportar(page);
    if (fs.existsSync(XML_NFE)) await anexarXml(page);

    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(titulo).toBeHidden();
    await expect(page.getByText('Estoque & Lotes PVPS').first()).toBeVisible();

    expect(await lerContador(page, /Itens \(\d+\)/)).toBe(itensAntes);
    expect(await lerContador(page, /Kardex \(\d+\)/)).toBe(kardexAntes);
  });

  // ---- Aba Kardex (tela de consulta: não há ações nas linhas) ----

  const TIPOS_KARDEX = /ENTRADA|SAIDA|AJUSTE|PERDA/i;

  // Cada movimentação é uma linha de `.divide-y` (seletor vindo do codegen)
  function movimentosKardex(page: Page) {
    return page.locator('.divide-y > div').filter({ hasText: TIPOS_KARDEX });
  }

  async function abrirKardex(page: Page) {
    await page.getByRole('button', { name: /Kardex \(\d+\)/ }).click();
    await expect(page.getByLabel('Filtrar movimentação Kardex')).toBeVisible();
    await expect(movimentosKardex(page).first()).toBeVisible();
  }

  test('Kardex: estrutura, tipos de movimentação e filtro', async ({ page }) => {
    await abrirKardex(page);
    const movimentos = movimentosKardex(page);
    const filtro = page.getByLabel('Filtrar movimentação Kardex');

    await test.step('Opções do filtro', async () => {
      const valores = await filtro
        .locator('option')
        .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value));
      expect(valores).toEqual(expect.arrayContaining(['all', 'entrada', 'saida', 'ajuste', 'perda']));
      await expect(filtro).toHaveValue('all');
    });

    await test.step('Toda linha tem autor, data e saldo', async () => {
      await expect(movimentos.filter({ hasNotText: /Por .+ em / })).toHaveCount(0);
      await expect(movimentos.filter({ hasNotText: /Saldo:/ })).toHaveCount(0);
    });

    await test.step('Filtro por tipo', async () => {
      const total = await movimentos.count();
      const casos = [
        { valor: 'entrada', badge: /ENTRADA/i, precisaTer: true },
        { valor: 'saida', badge: /SAIDA/i, precisaTer: true },
        { valor: 'ajuste', badge: /AJUSTE/i, precisaTer: false },
        { valor: 'perda', badge: /PERDA/i, precisaTer: false },
      ];

      for (const caso of casos) {
        await filtro.selectOption(caso.valor);
        if (caso.precisaTer) await expect(movimentos.first()).toBeVisible();
        await expect(movimentos.filter({ hasNotText: caso.badge })).toHaveCount(0);
      }

      await filtro.selectOption('all');
      await expect(movimentos).toHaveCount(total);
    });

    await test.step('Clicar em uma linha não navega (tela só de consulta)', async () => {
      const urlAntes = page.url();
      await movimentos.first().click();
      expect(page.url()).toBe(urlAntes);
      await expect(filtro).toBeVisible();
    });
  });

  test('Kardex: busca por palavra-chave', async ({ page }) => {
    await abrirKardex(page);
    const movimentos = movimentosKardex(page);
    const filtro = page.getByLabel('Filtrar movimentação Kardex');
    const busca = page.getByRole('textbox', { name: 'Buscar no Kardex...' });
    const total = await movimentos.count();

    for (const termo of ['Patinho', 'moido', 'bovino']) {
      await test.step(`Buscar "${termo}"`, async () => {
        await busca.fill(termo);
        await expect(movimentos.first()).toBeVisible();
        await expect(movimentos.filter({ hasNotText: new RegExp(termo, 'i') })).toHaveCount(0);
      });
    }

    await test.step('Busca sem resultado', async () => {
      await busca.fill('zzzxyz');
      await expect(movimentos).toHaveCount(0);
    });

    await test.step('Busca combinada com filtro de tipo', async () => {
      await filtro.selectOption('saida');
      await busca.fill('Patinho');
      await expect(movimentos.first()).toBeVisible();
      await expect(movimentos.filter({ hasNotText: /SAIDA/i })).toHaveCount(0);
      await expect(movimentos.filter({ hasNotText: /Patinho/i })).toHaveCount(0);
    });

    await test.step('Entrada mostra o lote', async () => {
      await filtro.selectOption('entrada');
      await expect(movimentos.first()).toBeVisible();
      await expect(movimentos.first()).toContainText(/Lote\s+L-\d+/);
    });

    await test.step('Limpar busca e filtro volta ao total', async () => {
      await busca.fill('');
      await filtro.selectOption('all');
      await expect(movimentos).toHaveCount(total);
    });
  });
});
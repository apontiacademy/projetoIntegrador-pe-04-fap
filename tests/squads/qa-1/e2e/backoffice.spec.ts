import { test, expect, type Page, type Locator } from 'playwright/test';
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const LAB_URL = 'https://lab.gastrocore.cesic.com.br/';
const ADMIN_EMAIL = 'admin@gastrolab.com.br';
const ADMIN_PASSWORD = process.env.GASTROLAB_ADMIN_PASSWORD || 'LabAdmin#2026';

const ESTOQUE_USUARIO = {
  email: process.env.E2E_EMAIL ?? 'estoque@gastrolab.com.br',
  senha: process.env.E2E_SENHA ?? 'LabEstoque#2026',
};

const XML_NFE = path.join(__dirname, 'fixtures', 'nfe-teste.xml');

// -----------------------------------------------------------------------------
// QA-1 | Backoffice: Ficha Técnica e Compras
// -----------------------------------------------------------------------------

test.describe('Backoffice: Ficha Técnica e Compras', () => {
  test('deve realizar login como Admin, navegar em Fichas Técnicas e acessar Cardápio & Compras', async ({ page }) => {
    await page.goto(LAB_URL);
    await page.getByRole('textbox', { name: 'nome@empresa.com.br' }).fill(ADMIN_EMAIL);
    await page.locator('input[type="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Entrar no Sistema' }).click();

    await expect(page.getByRole('button', { name: 'Fichas Técnicas' })).toBeVisible();

    await page.getByRole('button', { name: 'Fichas Técnicas' }).click();
    await page.getByRole('button', { name: 'Principal' }).click();
    await page.getByRole('button', { name: 'Guarnição' }).click();
    await page.getByRole('button', { name: 'Salada' }).click();
    await page.getByRole('button', { name: 'Molho' }).click();
    await page.getByRole('button', { name: 'Sobremesa' }).click();
    await page.getByRole('button', { name: 'Bebida' }).click();
    await page.getByRole('button', { name: 'Lanche' }).click();
    await page.getByRole('button', { name: 'Todas' }).click();

    await page.getByRole('button', { name: 'Cardápio & Compras' }).click();
    await expect(page).toHaveURL(/lab\.gastrocore\.cesic\.com\.br/);
  });
});

// -----------------------------------------------------------------------------
// QA-1 | Backoffice: Requisições D-1
// -----------------------------------------------------------------------------

const urlBase = process.env.E2E_BASE_URL || LAB_URL;
const nomeHost = new URL(urlBase).hostname.toLowerCase();
const hostsLocais = ['localhost', '127.0.0.1'];
const hostsPermitidos = [...hostsLocais, 'hml.gastrocore.cesic.com.br', 'lab.gastrocore.cesic.com.br'];
const sistemaWindows = process.platform === 'win32';

let processoServidor: ChildProcess | undefined;

const servidorEstaDisponivel = () =>
  fetch(urlBase).then((resposta) => resposta.ok, () => false);

const converterNumeroBrasileiro = (valor: string | null): number => {
  const texto = (valor ?? '').replace(/[^\d,.-]/g, '');

  if (!texto) return Number.NaN;

  return Number(
    texto.includes(',')
      ? texto.replace(/\./g, '').replace(',', '.')
      : texto,
  );
};

const contarCodigos = (codigos: string[]) =>
  codigos.reduce(
    (contagem, codigo) =>
      contagem.set(codigo, (contagem.get(codigo) ?? 0) + 1),
    new Map<string, number>(),
  );

const encontrarNovoCodigo = (
  codigos: string[],
  contagemAnterior: Map<string, number>,
) =>
  [...contarCodigos(codigos)].find(
    ([codigo, quantidade]) =>
      quantidade > (contagemAnterior.get(codigo) ?? 0),
  )?.[0];

const selecionarCardapioComInsumos = async (
  dialog: Locator,
): Promise<string> => {
  const selecaoCardapio = dialog.getByLabel('Cardápio Planejado');
  const preview = dialog.getByText(
    /Insumos Calculados \(Peso Bruto c\/ FC\):/,
  );
  const criarBtn = dialog.getByRole('button', { name: 'Criar Requisição D-1' });

  // Aguarda hidratacao dos cardapios persistidos do HML quando disponiveis
  await expect
    .poll(() => selecaoCardapio.locator('option').count(), { timeout: 10_000 })
    .toBeGreaterThan(0);

  const opcoesRaw = await selecaoCardapio.locator('option').evaluateAll(
    (elementos) =>
      (elementos as HTMLOptionElement[])
        .map(({ value, textContent }) => ({
          valor: value,
          descricao: textContent?.trim() ?? '',
        }))
        .filter(({ valor }) => valor),
  );

  const score = (o: { valor: string; descricao: string }) =>
    (o.valor.startsWith('sim-plan-') ? 2 : 0) +
    (o.descricao.includes('Almoço') ? 1 : 0);

  const opcoes = [...opcoesRaw]
    .sort((a, b) => score(b) - score(a))
    .slice(0, 40);

  for (const { valor, descricao } of opcoes) {
    await selecaoCardapio.selectOption(valor);

    await dialog.page().evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve()),
          ),
        ),
    );

    const textoPreview = await preview.textContent();
    const quantidadeInsumos = Number(
      textoPreview?.match(/:\s*(\d+)\s+itens/)?.[1] ?? 0,
    );

    const dataCardapio = descricao.match(/^\d{4}-\d{2}-\d{2}/)?.[0];

    if (quantidadeInsumos > 0 && dataCardapio && (await criarBtn.isEnabled())) {
      return dataCardapio;
    }
  }

  throw new Error('Nenhum cardápio com insumos calculados foi encontrado.');
};

const obterDiaAnterior = (dataIso: string): string => {
  const data = new Date(`${dataIso}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() - 1);
  return data.toISOString().slice(0, 10);
};

test.describe('Backoffice: Requisições D-1', () => {
  test.beforeAll(async () => {
    test.setTimeout(150_000);

    if (!hostsLocais.includes(nomeHost) || (await servidorEstaDisponivel())) {
      return;
    }

    processoServidor = sistemaWindows
      ? spawn('npm run dev:hml', {
          shell: true,
          stdio: 'ignore',
          windowsHide: true,
        })
      : spawn('npm', ['run', 'dev:hml'], { stdio: 'ignore' });

    await expect
      .poll(servidorEstaDisponivel, {
        message: `Servidor não ficou disponível em ${urlBase}.`,
        timeout: 120_000,
        intervals: [1_000],
      })
      .toBe(true);
  });

  test.afterAll(() => {
    if (!processoServidor?.pid) return;

    if (!sistemaWindows) {
      processoServidor.kill('SIGTERM');
      return;
    }

    try {
      execFileSync(
        'taskkill',
        ['/pid', String(processoServidor.pid), '/t', '/f'],
        { stdio: 'ignore' },
      );
    } catch {
      // O processo pode já ter sido encerrado.
    }
  });

  test('Gera, separa e registra devolução parcial de uma Requisição D-1', async ({ page }) => {
    test.setTimeout(90_000);

    expect(
      hostsPermitidos,
      'Execução permitida somente em localhost ou no HML autorizado.',
    ).toContain(nomeHost);

    const clicarBotao = (
      nome: string | RegExp,
      escopo: Locator | typeof page = page,
    ) => escopo.getByRole('button', { name: nome }).click();

    // Acesso rápido de Rafael Costa, conforme o fluxo original.
    await page.goto(urlBase);
    await clicarBotao(/Rafael Costa/);
    await clicarBotao(/Requisições D-1 \(\d+\)/);
    await clicarBotao('Gerar Separação D-1 do Cardápio');

    const dialog = page.getByRole('dialog', {
      name: 'Gerar Separação D-1 do Cardápio',
    });

    await expect(dialog).toBeVisible();

    const dataCardapio = await selecionarCardapioComInsumos(dialog);

    await dialog
      .getByLabel('Data de Consumo na Cozinha')
      .fill(obterDiaAnterior(dataCardapio));

    const localizadorCodigos = page.getByText(/^REQ-D1-\d{3}$/);
    const contagemAnterior = contarCodigos(
      await localizadorCodigos.allTextContents(),
    );

    await clicarBotao('Criar Requisição D-1', dialog);
    await expect(dialog).toHaveCount(0);

    let novoCodigo = '';

    await expect
      .poll(
        async () => {
          const codigos = await localizadorCodigos.allTextContents();
          novoCodigo = encontrarNovoCodigo(codigos, contagemAnterior) ?? '';
          return novoCodigo;
        },
        {
          message: 'Não foi possível identificar a nova requisição.',
          timeout: 15_000,
        },
      )
      .toBeTruthy();

    const card = page
      .getByText(novoCodigo, { exact: true })
      .nth(contagemAnterior.get(novoCodigo) ?? 0)
      .locator('xpath=../../../..');

    const primeiraLinha = card.locator('tbody tr').first();

    const validarStatus = (status: string) =>
      expect(card.getByText(status, { exact: true })).toBeVisible();

    const lerCelula = async (coluna: number) =>
      converterNumeroBrasileiro(
        await primeiraLinha.locator('td').nth(coluna).textContent(),
      );

    await validarStatus('Aguardando Separação');
    await expect(primeiraLinha).toBeVisible();

    await clicarBotao('Liberar / Separar D-1', card);
    await validarStatus('Separada / Em Turno');

    const quantidadeEntregue = await lerCelula(2);

    expect(
      quantidadeEntregue,
      'A quantidade entregue deve ser positiva.',
    ).toBeGreaterThan(0);

    await clicarBotao('Registrar Devolução', card);

    const campoDevolucao = page.getByLabel(/Devolvido \(/).first();
    await expect(campoDevolucao).toBeVisible();

    const quantidadeMaxima = Number(
      await campoDevolucao.getAttribute('max'),
    );

    expect(
      Number.isFinite(quantidadeMaxima) && quantidadeMaxima > 0.1,
      'A quantidade disponível para devolução deve ser maior que 0,1.',
    ).toBe(true);

    await campoDevolucao.fill('0.1');
    await clicarBotao('Confirmar Devolução no Kardex');

    await validarStatus('Parcial c/ Devolução');

    const quantidadeDevolvida = await lerCelula(3);

    expect(
      quantidadeDevolvida,
      'A quantidade devolvida deve ser positiva.',
    ).toBeGreaterThan(0);

    expect(quantidadeDevolvida).toBeLessThan(quantidadeEntregue);
  });
});

// -----------------------------------------------------------------------------
// QA-1 | Backoffice: Açougue e Notas Fiscais
// -----------------------------------------------------------------------------

async function abrirAba(page: Page, nome: RegExp) {
  await page.getByText(nome).first().click();
  await expect(page.getByText(nome).first()).toBeVisible();
}

test.describe('Backoffice: Açougue e Notas Fiscais', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LAB_URL);

    await page.getByPlaceholder('nome@empresa.com.br').fill(ESTOQUE_USUARIO.email);
    await page.locator('input[type="password"]').fill(ESTOQUE_USUARIO.senha);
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
      for (const coluna of [
        'Data / Unidade',
        'Corte / Proteína',
        'Bruto',
        'Degelo',
        'Apara + Rej.',
        'Limpo',
        '% Perda',
        'FC Real',
        'Status',
      ]) {
        await expect(page.getByText(coluna, { exact: true }).first()).toBeVisible();
      }
    });

    const linhas = page.getByRole('row').filter({
      hasText: /OK na Meta|Acima do Limite/,
    });

    await test.step('Há registros com status', async () => {
      await expect(linhas.first()).toBeVisible();
      expect(await linhas.count()).toBeGreaterThan(0);
    });

    await test.step('Filtro por categoria', async () => {
      await page.getByRole('button', { name: /^Bovino$/ }).click();
      await expect(linhas.first()).toBeVisible();
      await expect(linhas.filter({ hasNotText: 'Bovino' })).toHaveCount(0);

      await page.getByRole('button', { name: /^Aves \/ Frango$/ }).click();
      await expect(linhas.first()).toBeVisible();
      await expect(linhas.filter({ hasNotText: 'Aves / Frango' })).toHaveCount(0);

      await page.getByRole('button', { name: /^Todas/ }).click();
      await expect(linhas.first()).toBeVisible();
      expect(await linhas.count()).toBeGreaterThan(0);
    });
  });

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

    const insumo = dialog.getByLabel(/Vincular Insumo do Estoque/);
    const valor = await insumo.locator('option', { hasText: /Patinho bovino moido/i }).first().getAttribute('value');
    expect(valor, 'Insumo "Patinho bovino moido" não encontrado no select').toBeTruthy();
    await insumo.selectOption(valor!);

    const nome = dialog.getByRole('textbox', { name: 'Nome do Corte / Processo' });
    await expect(nome).toHaveValue(/Patinho bovino moido/i);
    if (d.nome) await nome.fill(d.nome);

    await dialog.getByRole('spinbutton', { name: 'Peso Bruto (kg)' }).fill(d.bruto);
    await dialog.getByRole('spinbutton', { name: 'Apara / Sebo (kg)' }).fill(d.apara);
    await dialog.getByRole('spinbutton', { name: 'Rejeito / Osso (kg)' }).fill(d.rejeito);
    await dialog.getByRole('spinbutton', { name: 'Meta Máx Perda (%)' }).fill(d.meta);
  }

  test('Açougue: cálculo em tempo real e cancelar', async ({ page }) => {
    await abrirAba(page, /Açougue \/ Proteínas/i);

    const dialog = await abrirModalBeneficiamento(page);

    await preencherBeneficiamento(dialog, {
      bruto: '40',
      apara: '3.5',
      rejeito: '1.5',
      meta: '18',
    });

    await test.step('Painel de resultado', async () => {
      await expect(dialog.getByText('35,00 kg')).toBeVisible();
      await expect(dialog.getByText(/kg \(12\.5%\)/)).toBeVisible();
      await expect(dialog.getByText('1.14')).toBeVisible();
      await expect(dialog.getByText('OK na Meta')).toBeVisible();
    });

    await test.step('Texto da baixa automática', async () => {
      await expect(
        dialog.getByText(/Dar baixa automática do Peso Bruto \(40 kg\)/),
      ).toBeVisible();
    });

    await test.step('Cancelar fecha o formulário sem salvar', async () => {
      await dialog.getByRole('button', { name: 'Cancelar' }).click();

      await expect(dialog).toBeHidden();

      await expect(
        page.getByRole('button', { name: 'Registrar Beneficiamento' }),
      ).toBeVisible();
    });
  });

  async function lerContador(page: Page, nome: RegExp) {
    const texto = await page.getByRole('button', { name: nome }).first().innerText();
    return Number(texto.match(/\((\d+)\)/)![1]);
  }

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

    const tabela = page.getByRole('table').filter({
      has: page.getByRole('columnheader', { name: 'Custo unitário' }),
    });

    await test.step('Colunas da pré-visualização', async () => {
      for (const coluna of ['Insumo', 'Categoria', 'Estoque', 'Custo unitário', 'Fornecedor', 'Lote / Validade']) {
        await expect(tabela.getByRole('columnheader', { name: coluna, exact: true })).toBeVisible();
      }
    });

    await test.step('Itens lidos do XML', async () => {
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

  test('Importar: cancelar não confirma a importação', async ({ page }) => {
    const titulo = await abrirModalImportar(page);

    if (fs.existsSync(XML_NFE)) {
      await anexarXml(page);

      await expect(
        page.getByText('Arquivo pronto para processamento'),
      ).toBeVisible();

      await expect(
        page.getByRole('button', { name: 'Importar 2 insumos' }),
      ).toBeEnabled();
    }

    await page.getByRole('button', { name: 'Cancelar' }).click();

    await expect(titulo).toBeHidden();

    await expect(
      page.getByText('Estoque & Lotes PVPS').first(),
    ).toBeVisible();

    await expect(
      page.getByText(/importação realizada com sucesso/i),
    ).toHaveCount(0);
  });

  const TIPOS_KARDEX = /ENTRADA|SAIDA|AJUSTE|PERDA/i;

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
        .evaluateAll((opts) =>
          opts.map((o) => (o as HTMLOptionElement).value),
        );

      expect(valores).toEqual(
        expect.arrayContaining(['all', 'entrada', 'saida', 'ajuste', 'perda']),
      );

      await expect(filtro).toHaveValue('all');
    });

    await test.step('Toda linha tem autor, data e saldo', async () => {
      await expect(movimentos.filter({ hasNotText: /Por .+ em / })).toHaveCount(0);
      await expect(movimentos.filter({ hasNotText: /Saldo:/ })).toHaveCount(0);
    });

    await test.step('Filtro por tipo', async () => {
      const casos = [
        { valor: 'entrada', badge: /ENTRADA/i, precisaTer: true },
        { valor: 'saida', badge: /SAIDA/i, precisaTer: true },
        { valor: 'ajuste', badge: /AJUSTE/i, precisaTer: false },
        { valor: 'perda', badge: /PERDA/i, precisaTer: false },
      ];

      for (const caso of casos) {
        await filtro.selectOption(caso.valor);

        if (caso.precisaTer) {
          await expect(movimentos.first()).toBeVisible();
        }

        await expect(
          movimentos.filter({ hasNotText: caso.badge }),
        ).toHaveCount(0);
      }

      await filtro.selectOption('all');

      await expect(filtro).toHaveValue('all');
      await expect(movimentos.first()).toBeVisible();
      expect(await movimentos.count()).toBeGreaterThan(0);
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

    for (const termo of ['Patinho', 'moido', 'bovino']) {
      await test.step(`Buscar "${termo}"`, async () => {
        await busca.fill(termo);

        await expect(movimentos.first()).toBeVisible();

        await expect(
          movimentos.filter({
            hasNotText: new RegExp(termo, 'i'),
          }),
        ).toHaveCount(0);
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

      await expect(busca).toHaveValue('');
      await expect(filtro).toHaveValue('all');
      await expect(movimentos.first()).toBeVisible();

      expect(await movimentos.count()).toBeGreaterThan(0);
    });
  });
});

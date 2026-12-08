import { test, expect, type Locator } from '@playwright/test';
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';

const urlBase = process.env.E2E_BASE_URL || 'https://lab.gastrocore.cesic.com.br';
const nomeHost = new URL(urlBase).hostname.toLowerCase();
const hostsLocais = ['localhost', '127.0.0.1'];
const hostsPermitidos = [...hostsLocais, 'hml.gastrocore.cesic.com.br', 'lab.gastrocore.cesic.com.br'];
const sistemaWindows = process.platform === 'win32';

let processoServidor: ChildProcess | undefined;

// Verifica se o servidor está respondendo.
const servidorEstaDisponivel = () =>
  fetch(urlBase).then((resposta) => resposta.ok, () => false);

// Converte números no formato brasileiro para number.
const converterNumeroBrasileiro = (valor: string | null): number => {
  const texto = (valor ?? '').replace(/[^\d,.-]/g, '');

  if (!texto) return Number.NaN;

  return Number(
    texto.includes(',')
      ? texto.replace(/\./g, '').replace(',', '.')
      : texto,
  );
};

// Conta quantas vezes cada código aparece na lista.
const contarCodigos = (codigos: string[]) =>
  codigos.reduce(
    (contagem, codigo) =>
      contagem.set(codigo, (contagem.get(codigo) ?? 0) + 1),
    new Map<string, number>(),
  );

// Identifica um novo código em relação à lista anterior.
const encontrarNovoCodigo = (
  codigos: string[],
  contagemAnterior: Map<string, number>,
) =>
  [...contarCodigos(codigos)].find(
    ([codigo, quantidade]) =>
      quantidade > (contagemAnterior.get(codigo) ?? 0),
  )?.[0];

// Seleciona o primeiro cardápio com insumos calculados e retorna sua data.
const selecionarCardapioComInsumos = async (
  dialog: Locator,
): Promise<string> => {
  const selecaoCardapio = dialog.getByLabel('Cardápio Planejado');
  const preview = dialog.getByText(
    /Insumos Calculados \(Peso Bruto c\/ FC\):/,
  );

  const opcoes = await selecaoCardapio.locator('option').evaluateAll(
    (elementos) =>
      (elementos as HTMLOptionElement[])
        .map(({ value, textContent }) => ({
          valor: value,
          descricao: textContent?.trim() ?? '',
        }))
        .filter(({ valor }) => valor),
  );

  for (const { valor, descricao } of opcoes) {
    await selecaoCardapio.selectOption(valor);

    // Aguarda ciclos de renderização após a mudança de seleção.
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

    if (quantidadeInsumos > 0 && dataCardapio) return dataCardapio;
  }

  throw new Error('Nenhum cardápio com insumos calculados foi encontrado.');
};

// Retorna a data do dia anterior.
const obterDiaAnterior = (dataIso: string): string => {
  const data = new Date(`${dataIso}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() - 1);
  return data.toISOString().slice(0, 10);
};

test.beforeAll(async () => {
  test.setTimeout(150_000);

  // Não inicia servidores externos nem duplica um servidor já ativo.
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

test('Gera, separa e registra devolução parcial de uma Requisição D-1', async ({
  page,
}) => {
  test.setTimeout(90_000);

  expect(
    hostsPermitidos,
    'Execução permitida somente em localhost ou no HML autorizado.',
  ).toContain(nomeHost);

  const clicarBotao = (
    nome: string | RegExp,
    escopo: Locator | typeof page = page,
  ) => escopo.getByRole('button', { name: nome }).click();

  // Login pelo acesso rápido e abertura do modal de geração.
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

  // Registra os códigos existentes antes da criação.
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

  // Localiza exclusivamente o card da requisição criada.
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

  // Etapa 1: validar criação.
  await validarStatus('Aguardando Separação');
  await expect(primeiraLinha).toBeVisible();

  // Etapa 2: liberar e separar.
  await clicarBotao('Liberar / Separar D-1', card);
  await validarStatus('Separada / Em Turno');

  const quantidadeEntregue = await lerCelula(2);

  expect(
    quantidadeEntregue,
    'A quantidade entregue deve ser positiva.',
  ).toBeGreaterThan(0);

  // Etapa 3: registrar devolução parcial.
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

  // Valida o estado final e as quantidades.
  await validarStatus('Parcial c/ Devolução');

  const quantidadeDevolvida = await lerCelula(3);

  expect(
    quantidadeDevolvida,
    'A quantidade devolvida deve ser positiva.',
  ).toBeGreaterThan(0);

  expect(quantidadeDevolvida).toBeLessThan(quantidadeEntregue);
});
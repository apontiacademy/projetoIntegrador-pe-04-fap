import { expect, test } from 'playwright/test';
import {
  EstoquePage,
  type AlteracaoDeCadastro,
  type EntradaDeLote,
  type NovoInsumo,
} from '../pages/estoque.page';
import { dataDaquiA, idDeTeste } from '../support/dados-de-teste';

// Caminhos felizes da tela Estoque & PVPS, com a sessão do estoquista salva pelo setup.
// No Lab os dados do estoque ficam no localStorage do navegador (não vão para o Supabase),
// e cada teste começa de uma cópia da sessão salva. Por isso o que um teste cadastra
// não aparece para os outros testes nem para as outras equipes.
test.describe('Estoque & PVPS - caminho feliz', { tag: '@estoque' }, () => {
  let estoque: EstoquePage;

  test.beforeEach(async ({ page }) => {
    estoque = new EstoquePage(page);
    await estoque.abrir();
  });

  // Regra (mesma do vencimento.feature da Sprint 1): o lote está vencido quando a validade
  // é anterior a hoje. Vencido tem a maior prioridade, então o status mostrado é "Lote Vencido".
  test('o filtro Vencido lista só insumos com validade anterior a hoje', async () => {
    // Dado: o estoque tem insumos vencidos (o número vem no próprio filtro)
    const totalNoFiltro = await estoque.quantidadeNoBotao(estoque.filtroVencido);
    expect(totalNoFiltro, 'o Lab precisa ter ao menos um insumo vencido').toBeGreaterThan(0);
    const hoje = await estoque.dataDeHoje();

    // Quando: aplico o filtro Vencido
    await estoque.filtroVencido.click();

    // Então: aparecem só os insumos vencidos, todos com o status "Lote Vencido"
    await expect(estoque.linhasDeItens).toHaveCount(totalNoFiltro);
    await expect(estoque.linhasDeItens.filter({ hasNotText: 'Lote Vencido' })).toHaveCount(0);

    // E: a validade de cada um é anterior a hoje
    const linhas = await estoque.lerLinhas();
    const naoVencidos = linhas.filter((linha) => linha.validade >= hoje);
    expect(naoVencidos, 'insumos no filtro Vencido com validade de hoje em diante').toEqual([]);
  });

  // Regra (mesma do status-estoque.feature da Sprint 1): o estoque está baixo quando o saldo
  // é igual ou menor que o mínimo. O status pode ser "Lote Vencido" em vez de "Estoque Baixo",
  // porque vencido tem prioridade; por isso aqui a conferência é pelos números.
  test('o filtro Baixo lista só insumos com saldo igual ou abaixo do mínimo', async () => {
    // Dado: o estoque tem insumos abaixo do mínimo (o número vem no próprio filtro)
    const totalNoFiltro = await estoque.quantidadeNoBotao(estoque.filtroBaixo);
    expect(totalNoFiltro, 'o Lab precisa ter ao menos um insumo abaixo do mínimo').toBeGreaterThan(0);

    // Quando: aplico o filtro Baixo
    await estoque.filtroBaixo.click();

    // Então: aparecem só os insumos com saldo igual ou menor que o mínimo
    await expect(estoque.linhasDeItens).toHaveCount(totalNoFiltro);
    const linhas = await estoque.lerLinhas();
    const acimaDoMinimo = linhas.filter((linha) => linha.saldo > linha.minimo);
    expect(acimaDoMinimo, 'insumos no filtro Baixo com saldo acima do mínimo').toEqual([]);
  });

  // Cadastro de produto: o insumo novo entra no almoxarifado com o lote de abertura,
  // e o Kardex registra essa primeira entrada (saldo de 0 para o saldo informado).
  test('cadastrar um insumo o inclui no almoxarifado e registra a entrada no Kardex', async ({ page }) => {
    // Dado: um insumo novo com saldo acima do mínimo e validade daqui a 90 dias
    // (por isso a situação esperada é "Normal")
    const insumo: NovoInsumo = {
      nome: idDeTeste(),
      unidade: 'kg',
      saldo: 40,
      minimo: 10,
      validade: dataDaquiA(90),
      lote: 'L-QA5-01',
    };
    const totalAntes = await estoque.quantidadeNoBotao(estoque.abaItens);

    // Quando: cadastro o insumo
    await estoque.cadastrarInsumo(insumo);

    // Então: o almoxarifado passa a ter um item a mais
    await expect(estoque.abaItens).toHaveText(`Itens (${totalAntes + 1})`);

    // E: o insumo aparece com os dados informados e a situação "Normal"
    await estoque.buscarItem(insumo.nome);
    await expect(estoque.linhasDeItens).toHaveCount(1);
    await expect(estoque.linhasDeItens).toContainText(insumo.lote);
    await expect(estoque.linhasDeItens).toContainText('Normal');
    expect(await estoque.lerLinhas()).toEqual([
      { nome: insumo.nome, validade: insumo.validade, saldo: insumo.saldo, minimo: insumo.minimo },
    ]);

    // E: o Kardex registra a entrada inicial do lote, com o saldo indo de 0 para 40
    await estoque.buscarNoKardex(insumo.nome);
    await expect(estoque.movimentacoesDoKardex).toHaveCount(1);
    await expect(estoque.movimentacoesDoKardex).toHaveText('Saldo: 0,0 -> 40,0 kg');
    await expect(page.getByText('ENTRADA', { exact: true })).toBeVisible();
    await expect(page.getByText(`Lote ${insumo.lote}`, { exact: true })).toBeVisible();
    await expect(page.getByText(/^Cadastro Inicial de Estoque \/ Lote de Abertura/)).toBeVisible();
  });

  // Gerenciamento do cadastro: a edição grava por cima do mesmo insumo (não cria outro), e o
  // mínimo novo vale na hora para o status, pela mesma regra do filtro Baixo. O saldo fica de
  // fora: num insumo com lotes o saldo mostrado é a soma dos lotes, e mudar o "Saldo Atual"
  // no cadastro não tem efeito (dúvida levada à QA Leader).
  test('editar o cadastro de um insumo atualiza os dados e o status pelo novo estoque mínimo', async ({
    page,
  }) => {
    // Dado: um insumo com 40 kg e mínimo de 10 kg, na situação "Normal"
    const insumo: NovoInsumo = {
      nome: idDeTeste(),
      unidade: 'kg',
      saldo: 40,
      minimo: 10,
      validade: dataDaquiA(90),
      lote: 'L-QA5-01',
    };
    await estoque.cadastrarInsumo(insumo);
    const totalDeItens = await estoque.quantidadeNoBotao(estoque.abaItens);
    const baixosAntes = await estoque.quantidadeNoBotao(estoque.filtroBaixo);
    await estoque.buscarItem(insumo.nome);
    await expect(estoque.linhasDeItens).toContainText('Normal');

    // E: a alteração do cadastro, com o mínimo novo (50 kg) acima do saldo
    const alteracao: AlteracaoDeCadastro = {
      minimo: 50,
      localizacao: 'Câmara Fria 2',
      fornecedor: 'Fornecedor QA5',
    };

    // Quando: abro a edição do insumo
    const formulario = await estoque.abrirEdicaoDe(insumo.nome);

    // Então: o formulário vem com os dados salvos
    await expect(formulario.getByLabel('Nome do Insumo')).toHaveValue(insumo.nome);
    await expect(formulario.getByLabel('Saldo Atual')).toHaveValue(String(insumo.saldo));
    await expect(formulario.getByLabel('Estoque Mínimo')).toHaveValue(String(insumo.minimo));

    // Quando: altero o mínimo, a localização e o fornecedor e salvo
    await estoque.salvarCadastro(formulario, alteracao);

    // Então: a aplicação confirma a alteração
    await expect(page.getByText(`Dados de "${insumo.nome}" atualizados com sucesso!`)).toBeVisible();

    // E: o insumo continua sendo um só, com o saldo e a validade de antes e o mínimo novo
    await expect(estoque.linhasDeItens).toHaveCount(1);
    expect(await estoque.lerLinhas()).toEqual([
      { nome: insumo.nome, validade: insumo.validade, saldo: insumo.saldo, minimo: alteracao.minimo },
    ]);
    await expect(estoque.linhasDeItens).toContainText(`${alteracao.localizacao} • ${alteracao.fornecedor}`);

    // E: com o saldo (40 kg) abaixo do mínimo novo (50 kg), o status passa a "Estoque Baixo"
    // e o filtro Baixo conta um item a mais
    await expect(estoque.linhasDeItens).toContainText('Estoque Baixo');
    await expect(estoque.filtroBaixo).toHaveText(`Baixo (${baixosAntes + 1})`);

    // E: o almoxarifado continua com o mesmo total de itens (sem a busca, que filtra o contador)
    await estoque.buscarItem('');
    await expect(estoque.abaItens).toHaveText(`Itens (${totalDeItens})`);
  });

  // Mesmo cenário do entrada-lote.feature da Sprint 1 ("Registrar a entrada de um lote por
  // nota fiscal"), com um insumo criado pelo próprio teste em vez de um item do Lab, para os
  // números não dependerem dos dados de lá. O custo médio fica de fora: o estoquista não vê custos.
  test('registrar a entrada de um lote por nota fiscal soma o saldo e registra no Kardex', async ({
    page,
  }) => {
    // Dado: um insumo com um lote de abertura de 40 kg, com validade daqui a 90 dias
    const insumo: NovoInsumo = {
      nome: idDeTeste(),
      unidade: 'kg',
      saldo: 40,
      minimo: 10,
      validade: dataDaquiA(90),
      lote: 'L-QA5-01',
    };
    await estoque.cadastrarInsumo(insumo);

    // Quando: registro a entrada de um lote de 25 kg, com validade daqui a 120 dias
    const entrada: EntradaDeLote = {
      marca: 'Marca QA5',
      lote: 'L-QA5-02',
      quantidade: 25,
      validade: dataDaquiA(120),
      fornecedor: 'Fornecedor QA5',
      notaFiscal: `NF-${idDeTeste()}`,
    };
    const gaveta = await estoque.abrirLotesDe(insumo.nome);
    await estoque.registrarEntradaDeLote(gaveta, entrada);

    // Então: o saldo do insumo passa para 65 kg (40 + 25)
    await expect(gaveta).toContainText('Saldo Consolidado: 65,0 kg');

    // E: o insumo passa a ter 2 lotes, o de abertura e o da nota. Aqui o lote que vence
    // primeiro também foi o primeiro a entrar; a ordenação por validade fica para a Sprint 3.
    // O lote de abertura recebe a marca padrão do sistema, por isso só o início dele é conferido.
    await expect(estoque.lotesDa(gaveta)).toHaveText([
      new RegExp(`^Lote ${insumo.lote} `),
      `Lote ${entrada.lote} (${entrada.marca})`,
    ]);

    // E: o Kardex registra uma entrada de 25 kg do lote novo, com a nota fiscal no motivo
    await estoque.fecharGaveta(gaveta);
    await estoque.buscarNoKardex(entrada.notaFiscal);
    await expect(estoque.movimentacoesDoKardex).toHaveCount(1);
    await expect(estoque.movimentacoesDoKardex).toHaveText('Saldo: 40,0 -> 65,0 kg');
    await expect(page.getByText('ENTRADA', { exact: true })).toBeVisible();
    await expect(page.getByText(`Lote ${entrada.lote}`, { exact: true })).toBeVisible();
    await expect(page.getByText(`Entrada de Compra / NF-e (${entrada.notaFiscal})`)).toBeVisible();
  });

  // Mesmos cenários do saida-pvps.feature da Sprint 1 (@CT01 e @CT02): a saída consome
  // primeiro o lote que vence primeiro (PVPS - Primeiro que Vence, Primeiro que Sai).
  test.describe('saída com baixa PVPS', () => {
    // Dado comum: um insumo com dois lotes, em que o lote da nota vence ANTES do lote de
    // abertura, embora tenha entrado depois. Assim o teste separa PVPS de "primeiro que entra,
    // primeiro que sai": se o sistema seguisse a ordem de entrada, baixaria o lote de abertura.
    const loteDeAbertura = 'L-QA5-01'; // 40 kg, vence daqui a 90 dias
    const loteQueVencePrimeiro = 'L-QA5-02'; // 25 kg, vence daqui a 30 dias
    let nomeDoInsumo: string;

    test.beforeEach(async () => {
      nomeDoInsumo = idDeTeste();
      await estoque.cadastrarInsumo({
        nome: nomeDoInsumo,
        unidade: 'kg',
        saldo: 40,
        minimo: 10,
        validade: dataDaquiA(90),
        lote: loteDeAbertura,
      });
      const gaveta = await estoque.abrirLotesDe(nomeDoInsumo);
      await estoque.registrarEntradaDeLote(gaveta, {
        marca: 'Marca QA5',
        lote: loteQueVencePrimeiro,
        quantidade: 25,
        validade: dataDaquiA(30),
        fornecedor: 'Fornecedor QA5',
        notaFiscal: `NF-${nomeDoInsumo}`,
      });
      await estoque.fecharGaveta(gaveta);
    });

    test('saída menor que o saldo do lote que vence primeiro baixa só desse lote', async ({
      page,
    }) => {
      // Quando: registro uma saída de 10 kg (o lote que vence primeiro tem 25 kg)
      const motivo = `Requisição ${idDeTeste()}`;
      await estoque.registrarSaida(nomeDoInsumo, 10, motivo);

      // Então: o lote que vence primeiro fica com 15 kg, e o de abertura continua com 40 kg
      const gaveta = await estoque.abrirLotesDe(nomeDoInsumo);
      await expect(gaveta).toContainText('Saldo Consolidado: 55,0 kg');
      await expect(estoque.loteNaGaveta(gaveta, loteQueVencePrimeiro)).toContainText('15,0 kg');
      await expect(estoque.loteNaGaveta(gaveta, loteDeAbertura)).toContainText('40,0 kg');

      // E: o Kardex registra a saída de 10 kg só do lote que vence primeiro
      await estoque.fecharGaveta(gaveta);
      await estoque.buscarNoKardex(motivo);
      await expect(estoque.movimentacoesDoKardex).toHaveCount(1);
      await expect(estoque.movimentacoesDoKardex).toHaveText('Saldo: 65,0 -> 55,0 kg');
      await expect(page.getByText('SAIDA', { exact: true })).toBeVisible();
      await expect(page.getByText(`Lote ${loteQueVencePrimeiro}`, { exact: true })).toBeVisible();
    });

    test('saída que esgota o lote que vence primeiro continua no próximo lote', async ({
      page,
    }) => {
      // Quando: registro uma saída de 30 kg (o lote que vence primeiro só tem 25 kg)
      const motivo = `Requisição ${idDeTeste()}`;
      await estoque.registrarSaida(nomeDoInsumo, 30, motivo);

      // Então: os 25 kg do lote que vence primeiro saem todos, e os 5 kg que faltam saem
      // do lote de abertura, que fica com 35 kg. O lote esgotado não é conferido aqui:
      // ele continua na lista com 0,0 kg, o que é uma dúvida para a Sprint 3.
      const gaveta = await estoque.abrirLotesDe(nomeDoInsumo);
      await expect(gaveta).toContainText('Saldo Consolidado: 35,0 kg');
      await expect(estoque.loteNaGaveta(gaveta, loteDeAbertura)).toContainText('35,0 kg');

      // E: o Kardex registra a saída de 30 kg com os dois lotes, na ordem em que foram baixados
      await estoque.fecharGaveta(gaveta);
      await estoque.buscarNoKardex(motivo);
      await expect(estoque.movimentacoesDoKardex).toHaveCount(1);
      await expect(estoque.movimentacoesDoKardex).toHaveText('Saldo: 65,0 -> 35,0 kg');
      await expect(page.getByText('SAIDA', { exact: true })).toBeVisible();
      await expect(
        page.getByText(`Lote ${loteQueVencePrimeiro}, ${loteDeAbertura}`, { exact: true })
      ).toBeVisible();
    });
  });
});

import { expect, test } from 'playwright/test';
import { EstoquePage, type NovoInsumo } from '../pages/estoque.page';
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
});

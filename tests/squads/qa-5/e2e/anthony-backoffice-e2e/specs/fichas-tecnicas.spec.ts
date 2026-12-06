import { expect, test } from 'playwright/test';
import { EstoquePage } from '../pages/estoque.page';
import { FichasTecnicasPage, type NovaFicha } from '../pages/fichas-tecnicas.page';
import { idDeTeste } from '../support/dados-de-teste';

/** Valor em reais no formato da aplicação, como "R$ 128,00". */
const emReais = (valor: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);

/** Número com duas casas no formato brasileiro, como "1,25". */
const comDuasCasas = (valor: number) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Arredonda para centavos, como a aplicação faz ao gravar os custos da ficha. */
const centavos = (valor: number) => Math.round(valor * 100) / 100;

// Caminhos felizes da tela Fichas Técnicas, com a sessão da nutricionista salva pelo setup
// (o estoquista não vê as fichas). Como o estoque, no Lab as fichas ficam no localStorage do
// navegador: o que um teste cria não aparece para os outros testes nem para as outras equipes.
test.describe('Fichas Técnicas - caminho feliz', { tag: '@fichas' }, () => {
  // Regras (recipeMath.ts e pricingStrategy.ts):
  // - Fator de Correção: FC = Peso Bruto / Peso Líquido
  // - Subtotal do insumo = Peso Bruto x custo médio do insumo no estoque
  // - Custo / PAX = soma dos subtotais (Custo Lote) / rendimento em porções
  // - Preço sugerido = Custo / PAX / (1 - margem alvo), a margem bruta sobre o preço de venda
  test('criar uma ficha técnica calcula FC, custos e preço sugerido com o custo médio do estoque', async ({
    page,
  }) => {
    // Dado: uma ficha com dois insumos do estoque, com perda no frango (FC acima de 1)
    const ficha: NovaFicha = {
      titulo: `${idDeTeste()} Frango ao Creme`,
      categoria: 'principal',
      rendimento: 25,
      porcaoEmGramas: 150,
      tempoEmMinutos: 50,
      margemAlvo: 65,
      modoDePreparo: 'Higienizar e cortar o frango, dourar e finalizar com o creme de leite. Cocção acima de 74°C.',
      insumos: [
        { nome: 'Peito de Frango Resfriado', unidade: 'kg', pesoBruto: 5, pesoLiquido: 4 },
        { nome: 'Creme de Leite Fresco UHT', unidade: 'L', pesoBruto: 2, pesoLiquido: 2 },
      ],
    };

    // E: o custo médio de cada insumo, lido na tela de estoque (é dele que a ficha tira o custo)
    const estoque = new EstoquePage(page);
    await estoque.abrir();
    const custos: number[] = [];
    for (const insumo of ficha.insumos) {
      const custo = await estoque.custoMedioDe(insumo.nome);
      expect(custo, `custo médio de ${insumo.nome}`).toBeGreaterThan(0);
      custos.push(custo);
    }

    // E: os valores esperados, calculados pelas regras acima
    const subtotais = ficha.insumos.map((insumo, i) => centavos(insumo.pesoBruto * custos[i]));
    const custoLote = centavos(subtotais.reduce((soma, subtotal) => soma + subtotal, 0));
    const custoPorPax = custoLote / ficha.rendimento;
    const precoSugerido = custoPorPax / (1 - ficha.margemAlvo / 100);

    const fichas = new FichasTecnicasPage(page);
    await fichas.abrir();
    await expect(fichas.cartoes.first()).toBeVisible();
    const fichasAntes = await fichas.cartoes.count();

    // Quando: preencho a nova ficha
    const formulario = await fichas.preencherNovaFicha(ficha);

    // Então: a prévia do formulário mostra o custo por porção e o preço sugerido pela margem alvo
    await expect(fichas.valorDoIndicador(formulario, 'Custo / PAX')).toHaveText(emReais(centavos(custoPorPax)));
    await expect(fichas.valorDoIndicador(formulario, 'Preço Sugerido')).toHaveText(
      emReais(centavos(precoSugerido))
    );

    // Quando: salvo a ficha
    await fichas.criarFicha(formulario);

    // Então: o banco de receitas passa a ter uma ficha a mais, com os dados informados
    await expect(fichas.cartoes).toHaveCount(fichasAntes + 1);
    const cartao = fichas.cartaoDa(ficha.titulo);
    await expect(cartao).toHaveCount(1);
    await expect(cartao).toContainText(`${ficha.rendimento} PAX`);
    await expect(cartao).toContainText(`${ficha.porcaoEmGramas} g`);
    await expect(cartao).toContainText(`${ficha.tempoEmMinutos} min`);
    await expect(cartao).toContainText(`Margem ${ficha.margemAlvo}%`);
    await expect(fichas.valorDoIndicador(cartao, 'Custo / Porção')).toHaveText(emReais(centavos(custoPorPax)));
    // E: a ficha herda o alergênico do creme de leite (cadastrado como "Lactose" no estoque)
    await expect(cartao).toContainText('Lactose');

    // E: a gaveta da ficha mostra o custo do lote, o custo por porção e o modo de preparo
    const gaveta = await fichas.abrirFicha(ficha.titulo);
    await expect(
      gaveta.getByText(
        `${ficha.rendimento} porções de ${ficha.porcaoEmGramas} g • Cocção ${ficha.tempoEmMinutos} min`
      )
    ).toBeVisible();
    await expect(fichas.valorDoIndicador(gaveta, 'Custo Lote')).toHaveText(emReais(custoLote));
    await expect(fichas.valorDoIndicador(gaveta, 'Custo / PAX')).toHaveText(emReais(centavos(custoPorPax)));
    await expect(gaveta.getByText(ficha.modoDePreparo, { exact: true })).toBeVisible();

    // E: a composição traz, para cada insumo, os pesos, o FC e o subtotal
    const composicao = fichas.linhasDaComposicao(gaveta);
    await expect(composicao).toHaveCount(ficha.insumos.length);
    for (const [i, insumo] of ficha.insumos.entries()) {
      await expect(composicao.nth(i).getByRole('cell')).toHaveText([
        insumo.nome,
        `${comDuasCasas(insumo.pesoBruto)} ${insumo.unidade}`,
        `${comDuasCasas(insumo.pesoLiquido)} ${insumo.unidade}`,
        comDuasCasas(insumo.pesoBruto / insumo.pesoLiquido),
        emReais(subtotais[i]),
      ]);
    }
  });
});

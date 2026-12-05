import { expect, type Locator, type Page } from 'playwright/test';

/** Dados de uma linha da tabela de insumos, já convertidos para comparar. */
export interface LinhaDoEstoque {
  nome: string;
  /** Validade do lote que vence primeiro, no formato AAAA-MM-DD. */
  validade: string;
  saldo: number;
  minimo: number;
}

/** Dados preenchidos no formulário "Cadastrar Novo Insumo". */
export interface NovoInsumo {
  nome: string;
  /** Valor da opção no campo Unidade, como "kg" ou "un". */
  unidade: string;
  saldo: number;
  minimo: number;
  /** AAAA-MM-DD */
  validade: string;
  lote: string;
}

/** Converte números no formato brasileiro ("1.250,0") para number (1250). */
function paraNumero(texto: string): number {
  return Number(texto.replace(/\./g, '').replace(',', '.'));
}

/**
 * Tela "Estoque & PVPS" do Backoffice (menu lateral).
 * No Lab a tela tem só as abas "Itens" e "Kardex": as abas "Requisições D-1" e "Açougue"
 * do código atual ainda não foram publicadas lá.
 */
export class EstoquePage {
  readonly page: Page;
  readonly itemDoMenu: Locator;
  readonly titulo: Locator;
  readonly botaoNovoInsumo: Locator;
  readonly abaItens: Locator;
  readonly abaKardex: Locator;
  readonly filtroBaixo: Locator;
  readonly filtroVencido: Locator;
  readonly buscaDeItens: Locator;
  readonly linhasDeItens: Locator;
  readonly buscaDoKardex: Locator;
  readonly movimentacoesDoKardex: Locator;

  constructor(page: Page) {
    this.page = page;
    // O nome do botão inclui o contador de itens abaixo do mínimo (ex.: "Estoque & PVPS 6"),
    // por isso a busca usa regex e fica restrita ao menu lateral.
    this.itemDoMenu = page.getByRole('navigation').getByRole('button', { name: /^Estoque & PVPS/ });
    this.titulo = page.getByRole('heading', { level: 1, name: 'Estoque & Lotes PVPS' });
    this.botaoNovoInsumo = page.getByRole('button', { name: 'Novo Insumo', exact: true });
    // Abas e filtros mostram a quantidade entre parênteses, como "Itens (30)" e "Vencido (11)".
    this.abaItens = page.getByRole('button', { name: /^Itens \(\d+\)$/ });
    this.abaKardex = page.getByRole('button', { name: /^Kardex \(\d+\)$/ });
    this.filtroBaixo = page.getByRole('button', { name: /^Baixo \(\d+\)$/ });
    this.filtroVencido = page.getByRole('button', { name: /^Vencido \(\d+\)$/ });
    // As buscas não têm rótulo (label nem aria-label), então só dá para achar pelo placeholder.
    this.buscaDeItens = page.getByPlaceholder('Buscar insumo, marca, lote...');
    this.linhasDeItens = page.getByRole('table').locator('tbody').getByRole('row');
    this.buscaDoKardex = page.getByPlaceholder('Buscar no Kardex...');
    // O Kardex não é uma tabela: cada movimentação termina com "Saldo: anterior -> novo".
    this.movimentacoesDoKardex = page.getByText(/^Saldo: .+ -> .+/);
  }

  async abrir(): Promise<void> {
    await this.page.goto('/');
    await this.itemDoMenu.click();
    await expect(this.titulo).toBeVisible();
  }

  /**
   * Cadastra um insumo pelo botão "Novo Insumo". Todos os campos usados nas conferências são
   * preenchidos, sem depender dos valores que o formulário já traz (a validade sugerida, por
   * exemplo, pode estar no passado).
   */
  async cadastrarInsumo(insumo: NovoInsumo): Promise<void> {
    await this.botaoNovoInsumo.click();
    const formulario = this.page.getByRole('dialog', { name: 'Cadastrar Novo Insumo' });
    await formulario.getByLabel('Nome do Insumo').fill(insumo.nome);
    await formulario.getByLabel('Unidade').selectOption(insumo.unidade);
    await formulario.getByLabel('Saldo Atual').fill(String(insumo.saldo));
    await formulario.getByLabel('Estoque Mínimo').fill(String(insumo.minimo));
    await formulario.getByLabel('Validade Lote').fill(insumo.validade);
    // exact: true porque "Lote" também casaria com "Validade Lote".
    await formulario.getByLabel('Lote', { exact: true }).fill(insumo.lote);
    await formulario.getByRole('button', { name: 'Cadastrar Insumo' }).click();
    await expect(formulario).toBeHidden();
  }

  /** Filtra a tabela de itens pelo texto (nome, marca, lote ou fornecedor). */
  async buscarItem(texto: string): Promise<void> {
    await this.buscaDeItens.fill(texto);
  }

  /** Abre a aba Kardex e filtra as movimentações pelo texto (insumo, lote, motivo...). */
  async buscarNoKardex(texto: string): Promise<void> {
    await this.abaKardex.click();
    await this.buscaDoKardex.fill(texto);
  }

  /** Lê o número entre parênteses no nome de um botão, como o 11 de "Vencido (11)". */
  async quantidadeNoBotao(botao: Locator): Promise<number> {
    const texto = await botao.innerText();
    const numero = texto.match(/\((\d+)\)/)?.[1];
    if (!numero) {
      throw new Error(`O botão "${texto}" não mostra a quantidade entre parênteses.`);
    }
    return Number(numero);
  }

  /**
   * Lê as linhas visíveis da tabela. As três primeiras colunas são iguais para todos os
   * perfis (a coluna de custo, quando aparece, vem depois do saldo).
   */
  async lerLinhas(): Promise<LinhaDoEstoque[]> {
    const linhas = await this.linhasDeItens.all();
    return Promise.all(
      linhas.map(async (linha) => {
        const celulas = linha.getByRole('cell');
        const insumo = await celulas.nth(0).innerText();
        const loteEValidade = await celulas.nth(1).innerText();
        const saldoEMinimo = await celulas.nth(2).innerText();

        const validade = loteEValidade.match(/\d{4}-\d{2}-\d{2}/)?.[0];
        const saldo = saldoEMinimo.match(/[\d.]+,\d+/)?.[0];
        const minimo = saldoEMinimo.match(/Mín:\s*([\d.]+,\d+)/)?.[1];
        const nome = insumo.split('\n')[0].trim();
        if (!validade || !saldo || !minimo) {
          throw new Error(`Não consegui ler validade, saldo e mínimo da linha "${nome}".`);
        }
        return { nome, validade, saldo: paraNumero(saldo), minimo: paraNumero(minimo) };
      })
    );
  }

  /** Data de hoje no relógio e no fuso do navegador (os mesmos que a aplicação usa), em AAAA-MM-DD. */
  async dataDeHoje(): Promise<string> {
    return this.page.evaluate(() => {
      const hoje = new Date();
      const mes = String(hoje.getMonth() + 1).padStart(2, '0');
      const dia = String(hoje.getDate()).padStart(2, '0');
      return `${hoje.getFullYear()}-${mes}-${dia}`;
    });
  }
}

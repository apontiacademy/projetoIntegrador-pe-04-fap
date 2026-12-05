import { expect, type Locator, type Page } from 'playwright/test';

/** Dados de uma linha da tabela de insumos, já convertidos para comparar. */
export interface LinhaDoEstoque {
  nome: string;
  /** Validade do lote que vence primeiro, no formato AAAA-MM-DD. */
  validade: string;
  saldo: number;
  minimo: number;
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
  readonly filtroBaixo: Locator;
  readonly filtroVencido: Locator;
  readonly linhasDeItens: Locator;

  constructor(page: Page) {
    this.page = page;
    // O nome do botão inclui o contador de itens abaixo do mínimo (ex.: "Estoque & PVPS 6"),
    // por isso a busca usa regex e fica restrita ao menu lateral.
    this.itemDoMenu = page.getByRole('navigation').getByRole('button', { name: /^Estoque & PVPS/ });
    this.titulo = page.getByRole('heading', { level: 1, name: 'Estoque & Lotes PVPS' });
    // Os filtros mostram a quantidade entre parênteses, como "Vencido (11)".
    this.filtroBaixo = page.getByRole('button', { name: /^Baixo \(\d+\)$/ });
    this.filtroVencido = page.getByRole('button', { name: /^Vencido \(\d+\)$/ });
    this.linhasDeItens = page.getByRole('table').locator('tbody').getByRole('row');
  }

  async abrir(): Promise<void> {
    await this.page.goto('/');
    await this.itemDoMenu.click();
    await expect(this.titulo).toBeVisible();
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

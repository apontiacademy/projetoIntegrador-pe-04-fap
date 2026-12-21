import { expect, type Locator, type Page } from 'playwright/test';

/** Uma movimentação do Kardex, já convertida para comparar. */
export interface MovimentacaoDoKardex {
  /** Lotes baixados, na ordem em que a baixa os consumiu (ex.: "L-B, L-A"). */
  lotes: string;
  quantidade: number;
  saldoAnterior: number;
  saldoNovo: number;
}

/** Converte números no formato brasileiro ("1.250,0") para number (1250). */
function paraNumero(texto: string): number {
  return Number(texto.replace(/\./g, '').replace(',', '.'));
}

/**
 * Tela "Estoque & PVPS" do Backoffice. Mesmos seletores da Sprint 2 (anthony-backoffice-e2e),
 * só com o que os casos negativos da baixa PVPS usam.
 */
export class EstoquePage {
  readonly page: Page;
  readonly itemDoMenu: Locator;
  readonly titulo: Locator;
  readonly abaKardex: Locator;
  readonly buscaDeItens: Locator;
  readonly linhasDeItens: Locator;
  readonly buscaDoKardex: Locator;
  /** Movimentações do Kardex. Cada uma termina com "Saldo: anterior -> novo". */
  readonly movimentacoesDoKardex: Locator;

  constructor(page: Page) {
    this.page = page;
    // O nome do botão inclui o contador de itens abaixo do mínimo (ex.: "Estoque & PVPS 6").
    this.itemDoMenu = page.getByRole('navigation').getByRole('button', { name: /^Estoque & PVPS/ });
    this.titulo = page.getByRole('heading', { level: 1, name: 'Estoque & Lotes PVPS' });
    this.abaKardex = page.getByRole('button', { name: /^Kardex \(\d+\)$/ });
    // As buscas não têm rótulo (label nem aria-label), então só dá para achar pelo placeholder.
    this.buscaDeItens = page.getByPlaceholder('Buscar insumo, marca, lote...');
    this.linhasDeItens = page.getByRole('table').locator('tbody').getByRole('row');
    this.buscaDoKardex = page.getByPlaceholder('Buscar no Kardex...');
    // A linha inteira da movimentação fica dois níveis acima do texto "Saldo: ...".
    this.movimentacoesDoKardex = page.getByText(/^Saldo: .+ -> .+/).locator('xpath=../..');
  }

  /**
   * Abre a tela e espera o insumo simulado aparecer. Ele só aparece quando os dados do banco chegam
   * ao navegador, então a espera também garante que o teste não age sobre os dados antigos.
   */
  async abrirCom(nomeDoInsumo: string): Promise<void> {
    await this.page.goto('/');
    await this.itemDoMenu.click();
    await expect(this.titulo).toBeVisible();
    await this.buscaDeItens.fill(nomeDoInsumo);
    await expect(this.linhasDeItens).toHaveCount(1);
  }

  /** Abre "Movimentar Estoque" na linha do insumo e preenche uma saída, sem registrar. */
  async preencherSaida(nomeDoInsumo: string, quantidade: number, motivo: string): Promise<Locator> {
    await this.buscaDeItens.fill(nomeDoInsumo);
    await this.linhasDeItens.getByRole('button', { name: 'Movimentar Estoque' }).click();
    const formulario = this.page.getByRole('dialog', { name: /^Movimentar Estoque/ });
    await formulario.getByLabel('Tipo de Operação').selectOption('saida');
    // O rótulo inclui a unidade do insumo, como "Quantidade (kg)".
    await formulario.getByLabel(/^Quantidade/).fill(String(quantidade));
    await formulario.getByLabel('Motivo / Documento').fill(motivo);
    return formulario;
  }

  /** Registra uma saída (baixa PVPS automática) e espera o formulário fechar. */
  async registrarSaida(nomeDoInsumo: string, quantidade: number, motivo: string): Promise<void> {
    const formulario = await this.preencherSaida(nomeDoInsumo, quantidade, motivo);
    await formulario.getByRole('button', { name: 'Registrar no Kardex' }).click();
    await expect(formulario).toBeHidden();
  }

  /** Se o campo Quantidade do formulário está abaixo do mínimo permitido (validação do navegador). */
  async quantidadeAbaixoDoMinimo(formulario: Locator): Promise<boolean> {
    return formulario
      .getByLabel(/^Quantidade/)
      .evaluate((campo) => (campo as HTMLInputElement).validity.rangeUnderflow);
  }

  async cancelar(formulario: Locator): Promise<void> {
    await formulario.getByRole('button', { name: 'Cancelar' }).click();
    await expect(formulario).toBeHidden();
  }

  /** Abre a gaveta de lotes e Kardex do insumo. O nome da gaveta é o nome do insumo. */
  async abrirLotesDe(nomeDoInsumo: string): Promise<Locator> {
    await this.buscaDeItens.fill(nomeDoInsumo);
    await this.linhasDeItens.getByRole('button', { name: 'Inspecionar Lotes PVPS e Kardex' }).click();
    const gaveta = this.page.getByRole('dialog', { name: nomeDoInsumo, exact: true });
    await expect(gaveta).toBeVisible();
    return gaveta;
  }

  /**
   * Saldo de cada lote listado na gaveta, pelo número do lote. O título "Lote X (marca)" fica dois
   * níveis abaixo do cartão do lote, e o saldo é o último número do cartão.
   */
  async lerLotes(gaveta: Locator): Promise<Record<string, number>> {
    const titulos = await gaveta.getByText(/^Lote .+ \(.+\)$/).all();
    const lotes: Record<string, number> = {};
    for (const titulo of titulos) {
      const numero = (await titulo.innerText()).match(/^Lote (.+) \(/)?.[1];
      const cartao = await titulo.locator('xpath=../..').innerText();
      const saldo = [...cartao.matchAll(/([\d.]+,\d+)\s*[A-Za-z]+/g)].pop()?.[1];
      if (!numero || !saldo) {
        throw new Error(`Não consegui ler o número e o saldo do lote no cartão "${cartao}".`);
      }
      lotes[numero] = paraNumero(saldo);
    }
    return lotes;
  }

  async fecharGaveta(gaveta: Locator): Promise<void> {
    await gaveta.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(gaveta).toBeHidden();
  }

  /**
   * Lê do Kardex as movimentações com o motivo informado (pode não haver nenhuma).
   * Antes de ler, espera o filtro da busca ser aplicado: nenhuma linha sem o motivo na tela.
   */
  async lerMovimentacoes(motivo: string): Promise<MovimentacaoDoKardex[]> {
    await this.buscaDeItens.fill('');
    await this.abaKardex.click();
    await this.buscaDoKardex.fill(motivo);
    await expect(this.movimentacoesDoKardex.filter({ hasNotText: motivo })).toHaveCount(0);

    const linhas = await this.movimentacoesDoKardex.all();
    return Promise.all(
      linhas.map(async (linha) => {
        // "Lote L-B, L-A", a quantidade no último negrito ("-16,0 kg") e "Saldo: 15,0 -> 0,0 kg".
        const lotes = (await linha.getByText(/^Lote /).innerText()).replace(/^Lote /, '');
        const quantidade = (await linha.locator('strong').last().innerText()).match(/([\d.]+,\d+)/)?.[1];
        const saldo = (await linha.getByText(/^Saldo: /).innerText()).match(/Saldo: ([\d.]+,\d+) -> ([\d.]+,\d+)/);
        if (!quantidade || !saldo) {
          throw new Error(`Não consegui ler a quantidade e o saldo da movimentação "${await linha.innerText()}".`);
        }
        return {
          lotes,
          quantidade: paraNumero(quantidade),
          saldoAnterior: paraNumero(saldo[1]),
          saldoNovo: paraNumero(saldo[2]),
        };
      })
    );
  }
}

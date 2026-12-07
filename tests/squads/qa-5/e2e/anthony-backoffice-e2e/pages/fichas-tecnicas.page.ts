import { expect, type Locator, type Page } from 'playwright/test';

/** Um insumo da ficha, com os pesos na unidade do insumo (kg ou L), como pede o formulário. */
export interface InsumoDaFicha {
  /** Nome igual ao da tela de estoque. */
  nome: string;
  /** Unidade que aparece entre parênteses na lista do formulário, como "kg" ou "L". */
  unidade: string;
  pesoBruto: number;
  pesoLiquido: number;
}

/** Dados preenchidos no formulário "Nova Ficha Técnica". */
export interface NovaFicha {
  titulo: string;
  /** Valor da opção no campo Categoria, como "principal" ou "sobremesa". */
  categoria: string;
  /** Rendimento em porções (PAX). */
  rendimento: number;
  porcaoEmGramas: number;
  tempoEmMinutos: number;
  /** Margem alvo em %, usada no preço sugerido. */
  margemAlvo: number;
  modoDePreparo: string;
  insumos: InsumoDaFicha[];
}

/**
 * Tela "Fichas Técnicas" do Backoffice (menu lateral), com o banco de receitas em cartões.
 * Precisa de um perfil que edite receitas e veja custos, como a nutricionista.
 */
export class FichasTecnicasPage {
  readonly page: Page;
  readonly itemDoMenu: Locator;
  readonly titulo: Locator;
  readonly botaoNovaFicha: Locator;
  readonly busca: Locator;
  readonly cartoes: Locator;

  constructor(page: Page) {
    this.page = page;
    this.itemDoMenu = page.getByRole('navigation').getByRole('button', { name: 'Fichas Técnicas', exact: true });
    this.titulo = page.getByRole('heading', { level: 1, name: 'Fichas Técnicas & POP' });
    this.botaoNovaFicha = page.getByRole('button', { name: 'Nova Ficha Técnica', exact: true });
    // A busca não tem rótulo (label nem aria-label), então só dá para achar pelo placeholder.
    this.busca = page.getByPlaceholder('Buscar receita ou POP...');
    // Cada ficha é um cartão <article> com o título como heading.
    this.cartoes = page.getByRole('main').getByRole('article');
  }

  async abrir(): Promise<void> {
    await this.page.goto('/');
    await this.itemDoMenu.click();
    await expect(this.titulo).toBeVisible();
  }

  /**
   * Abre "Nova Ficha Técnica" e preenche o formulário, sem salvar, para dar tempo de conferir
   * a prévia de custos. Devolve o formulário, que fica aberto.
   */
  async preencherNovaFicha(ficha: NovaFicha): Promise<Locator> {
    await this.botaoNovaFicha.click();
    const formulario = this.page.getByRole('dialog', { name: 'Nova Ficha Técnica' });
    await expect(formulario).toBeVisible();

    // As linhas de insumo vêm ANTES do título. O botão "Adicionar Insumo" não tem type="button",
    // então também envia o formulário: com o título preenchido, o clique salva a ficha incompleta
    // e fecha o formulário (defeito levado à QA Leader). Com o título ainda vazio, o campo
    // obrigatório bloqueia o envio e o clique só adiciona a linha. Esta ordem funciona antes e
    // depois da correção.
    const linhas = this.linhasDeInsumo(formulario);
    // O formulário já abre com uma linha de insumo; as outras entram pelo botão "Adicionar Insumo".
    for (let posicao = 1; posicao < ficha.insumos.length; posicao++) {
      await formulario.getByRole('button', { name: 'Adicionar Insumo' }).click();
    }
    await expect(linhas).toHaveCount(ficha.insumos.length);
    for (const [posicao, insumo] of ficha.insumos.entries()) {
      // A lista de insumos não tem rótulo: é o único combobox da linha.
      await linhas.nth(posicao).getByRole('combobox').selectOption({ label: `${insumo.nome} (${insumo.unidade})` });
      await this.preencherPesos(formulario, posicao, insumo);
    }

    await formulario.getByLabel('Título da Preparação').fill(ficha.titulo);
    await formulario.getByLabel('Categoria').selectOption(ficha.categoria);
    await this.preencherRendimento(formulario, ficha.rendimento);
    await formulario.getByLabel('Porção (g)').fill(String(ficha.porcaoEmGramas));
    await formulario.getByLabel('Tempo (min)').fill(String(ficha.tempoEmMinutos));

    // O texto "Modo de Preparo (POP)" não está ligado ao campo, por isso o placeholder.
    await formulario.getByPlaceholder('Descreva as etapas térmicas e de pré-preparo...').fill(ficha.modoDePreparo);
    await formulario.getByLabel('Margem Alvo (%)').fill(String(ficha.margemAlvo));
    return formulario;
  }

  /** Salva o formulário aberto por preencherNovaFicha e espera ele fechar. */
  async criarFicha(formulario: Locator): Promise<void> {
    await formulario.getByRole('button', { name: 'Criar Ficha Técnica' }).click();
    await expect(formulario).toBeHidden();
  }

  /**
   * Abre a ficha e clica em "Editar Ficha". O formulário "Editar Ficha Técnica" já vem com os
   * dados salvos, e a gaveta fecha sozinha.
   */
  async abrirEdicao(tituloDaFicha: string): Promise<Locator> {
    const gaveta = await this.abrirFicha(tituloDaFicha);
    await gaveta.getByRole('button', { name: 'Editar Ficha' }).click();
    const formulario = this.page.getByRole('dialog', { name: 'Editar Ficha Técnica' });
    await expect(formulario).toBeVisible();
    return formulario;
  }

  /** Salva o formulário aberto por abrirEdicao e espera ele fechar. */
  async salvarAlteracoes(formulario: Locator): Promise<void> {
    await formulario.getByRole('button', { name: 'Salvar Alterações' }).click();
    await expect(formulario).toBeHidden();
  }

  /** Preenche o rendimento da ficha, em porções (PAX). */
  async preencherRendimento(formulario: Locator, porcoes: number): Promise<void> {
    await formulario.getByLabel('Rendimento (PAX)').fill(String(porcoes));
  }

  /** Preenche os pesos bruto e líquido de uma linha de insumo do formulário (a primeira é a 0). */
  async preencherPesos(formulario: Locator, posicao: number, insumo: InsumoDaFicha): Promise<void> {
    const linha = this.linhasDeInsumo(formulario).nth(posicao);
    // Os pesos têm só o atributo title ("Peso Bruto" e "Peso Líquido"), que vira o nome acessível.
    await linha.getByRole('spinbutton', { name: 'Peso Bruto' }).fill(String(insumo.pesoBruto));
    await linha.getByRole('spinbutton', { name: 'Peso Líquido' }).fill(String(insumo.pesoLiquido));
  }

  /**
   * Linhas de insumo do formulário. Cada linha tem o botão "Remover ingrediente", e a linha
   * é o elemento pai dele.
   */
  linhasDeInsumo(formulario: Locator): Locator {
    return formulario.getByRole('button', { name: 'Remover ingrediente' }).locator('xpath=..');
  }

  /**
   * Valor em destaque de um indicador, como "Custo / PAX", "Preço Sugerido", "Custo Lote" ou
   * "Custo / Porção". No formulário, no cartão e na gaveta o valor vem logo depois do rótulo.
   */
  valorDoIndicador(area: Locator, rotulo: string): Locator {
    return area.getByText(rotulo, { exact: true }).locator('xpath=following-sibling::strong');
  }

  /** Cartão de uma ficha no banco de receitas, achado pelo título. */
  cartaoDa(tituloDaFicha: string): Locator {
    return this.cartoes.filter({ has: this.page.getByRole('heading', { name: tituloDaFicha, exact: true }) });
  }

  /** Abre a gaveta da ficha (POP e composição) clicando no cartão. O nome da gaveta é o título da ficha. */
  async abrirFicha(tituloDaFicha: string): Promise<Locator> {
    await this.cartaoDa(tituloDaFicha).click();
    const gaveta = this.page.getByRole('dialog', { name: tituloDaFicha, exact: true });
    await expect(gaveta).toBeVisible();
    return gaveta;
  }

  /** Linhas da tabela "Composição & Fator de Correção" da gaveta, uma por insumo. */
  linhasDaComposicao(gaveta: Locator): Locator {
    return gaveta.getByRole('table').locator('tbody').getByRole('row');
  }
}

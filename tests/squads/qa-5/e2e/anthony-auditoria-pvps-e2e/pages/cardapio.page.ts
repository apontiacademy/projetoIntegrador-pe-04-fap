import { expect, type Locator, type Page } from 'playwright/test';
import { diaEMes, diasEntre, segundaFeiraDaSemana } from '../support/datas';

/** Tela "Cardápio & Compras" do Backoffice, na visão "Semana" (a que abre por padrão). */
export class CardapioPage {
  readonly page: Page;
  readonly itemDoMenu: Locator;
  /** Botão da trava. O texto muda com o estado; o estado em si fica no aria-pressed. */
  readonly botaoTrava: Locator;
  readonly semanaAnterior: Locator;
  readonly proximaSemana: Locator;
  private readonly hoje: string;
  /** Segunda-feira da semana que está na tela. */
  private semanaNaTela: string;

  /** `hoje` é a data de hoje no fuso do navegador: a tela sempre abre na semana dela. */
  constructor(page: Page, hoje: string) {
    this.page = page;
    this.hoje = hoje;
    this.semanaNaTela = segundaFeiraDaSemana(hoje);
    this.itemDoMenu = page.getByRole('navigation').getByRole('button', { name: 'Cardápio & Compras', exact: true });
    this.botaoTrava = page.getByRole('button', { name: /^Auditoria: (Liberada|Bloqueada)$/ });
    this.semanaAnterior = page.getByRole('button', { name: 'Semana anterior' });
    this.proximaSemana = page.getByRole('button', { name: 'Próxima semana' });
  }

  /**
   * Abre a tela já com os dados do banco carregados, incluindo os cardápios simulados.
   *
   * A aplicação primeiro mostra os dados guardados no navegador e só depois troca pelos do banco.
   * A tela de cardápio escolhe a semana exibida no momento em que é montada (e a nutricionista já cai
   * nela ao entrar), então: espera os dados do banco chegarem ao navegador, recarrega a página para a
   * tela nascer com eles e só então a abre pelo menu.
   */
  async abrir(pratoSimulado: string): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForFunction(
      (prato) =>
        Object.keys(localStorage).some(
          (chave) => chave.endsWith('menuPlans') && (localStorage.getItem(chave) ?? '').includes(prato)
        ),
      pratoSimulado
    );
    await this.recarregar();
  }

  /** Recarrega a página e volta para a tela, que reabre na semana de hoje. */
  async recarregar(): Promise<void> {
    await this.page.reload();
    await this.itemDoMenu.click();
    await expect(this.botaoTrava).toBeVisible();
    this.semanaNaTela = segundaFeiraDaSemana(this.hoje);
  }

  async bloquearAuditoria(): Promise<void> {
    await expect(this.botaoTrava).toHaveAttribute('aria-pressed', 'false');
    await this.botaoTrava.click();
    await expect(this.botaoTrava).toHaveAttribute('aria-pressed', 'true');
    await expect(this.botaoTrava).toHaveText('Auditoria: Bloqueada');
  }

  async liberarAuditoria(): Promise<void> {
    await expect(this.botaoTrava).toHaveAttribute('aria-pressed', 'true');
    await this.botaoTrava.click();
    await expect(this.botaoTrava).toHaveAttribute('aria-pressed', 'false');
    await expect(this.botaoTrava).toHaveText('Auditoria: Liberada');
  }

  /**
   * Navega pelas setas até a semana da data. Ontem ou amanhã podem estar em outra semana
   * (por exemplo, numa segunda-feira, ontem é domingo da semana anterior).
   */
  async mostrarSemanaDe(data: string): Promise<void> {
    const alvo = segundaFeiraDaSemana(data);
    const semanas = diasEntre(this.semanaNaTela, alvo) / 7;
    for (let i = 0; i < Math.abs(semanas); i++) {
      await (semanas > 0 ? this.proximaSemana : this.semanaAnterior).click();
    }
    this.semanaNaTela = alvo;
    // O filtro de dias mostra um botão por dia da semana na tela, como "Dom 13/12 (1)".
    await expect(
      this.page.getByRole('button', { name: new RegExp(`^\\S+ ${diaEMes(data)} \\(\\d+\\)$`) })
    ).toBeVisible();
  }

  /** Cartão de um cardápio na semana exibida, achado pelo prato principal. */
  cartao(prato: string): Locator {
    return this.page.getByRole('article').filter({ hasText: prato });
  }

  /** Botão "Editar cardápio <dia>" de um cartão. A trava de auditoria o esconde nos dias anteriores a hoje. */
  botaoEditar(cartao: Locator): Locator {
    return cartao.getByRole('button', { name: /^Editar cardápio / });
  }

  /** Replica um cardápio pelo botão "Replicar para outra data" do cartão (o botão só tem o title). */
  async replicarPara(cartao: Locator, dataDestino: string): Promise<void> {
    await cartao.getByRole('button', { name: 'Replicar para outra data' }).click();
    const formulario = this.page.getByRole('dialog', { name: /^Reaproveitar Cardápio de / });
    // O rótulo "Data de Destino" não está ligado ao campo (sem for/id). É o único campo de data do formulário.
    await formulario.locator('input[type="date"]').fill(dataDestino);
    await formulario.getByRole('button', { name: 'Confirmar Replicação' }).click();
  }
}

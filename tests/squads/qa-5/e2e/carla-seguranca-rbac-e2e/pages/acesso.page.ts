import { expect, type Locator, type Page } from 'playwright/test';
import type { Perfil } from '../support/perfis';

/** Tela de login (abas "Escritório" e "Cozinha PIN") e as telas que aparecem depois dela. */
export class AcessoPage {
  readonly page: Page;
  readonly abaEscritorio: Locator;
  readonly abaPin: Locator;
  readonly visorPin: Locator;
  readonly botaoConfirmarPin: Locator;
  readonly campoEmail: Locator;
  readonly campoSenha: Locator;
  readonly botaoEntrar: Locator;
  readonly menuLateral: Locator;
  readonly estacoesKds: Locator;
  readonly botaoSegurarBackoffice: Locator;
  readonly botaoSair: Locator;
  readonly botaoTrocarPin: Locator;

  constructor(page: Page) {
    this.page = page;
    this.abaEscritorio = page.getByRole('button', { name: 'Escritório', exact: true });
    this.abaPin = page.getByRole('button', { name: 'Cozinha PIN', exact: true });
    this.visorPin = page.getByLabel('Visor de PIN');
    // O botão de confirmar é o último do teclado e só tem ícone (sem nome acessível).
    this.botaoConfirmarPin = page.locator('div.grid.grid-cols-3 button').last();
    this.campoEmail = page.getByPlaceholder('nome@empresa.com.br');
    this.campoSenha = page.locator('input[type="password"]');
    this.botaoEntrar = page.getByRole('button', { name: 'Entrar no Sistema', exact: true });
    this.menuLateral = page.getByRole('navigation').first();
    this.estacoesKds = page.getByRole('navigation', { name: /estações do kds/i });
    this.botaoSegurarBackoffice = page.getByRole('button', { name: /segure p\/ backoffice/i });
    this.botaoSair = page.getByRole('button', { name: 'Sair', exact: true });
    this.botaoTrocarPin = page.getByRole('button', { name: /trocar pin/i });
  }

  async abrir(caminho = '/'): Promise<void> {
    await this.page.goto(caminho);
    await expect(this.abaEscritorio.or(this.estacoesKds).or(this.menuLateral)).toBeVisible();
  }

  async abrirAbaPin(): Promise<void> {
    await this.abaPin.click();
    await expect(this.visorPin).toBeVisible();
  }

  /** Toca nos dígitos do teclado. Com 4 dígitos o app envia o login sozinho. */
  async digitarPin(pin: string, escopo: Locator = this.page.locator('body')): Promise<void> {
    for (const digito of pin) {
      await escopo.getByRole('button', { name: digito, exact: true }).first().click();
    }
  }

  async entrarPorPin(perfil: Pick<Perfil, 'pin'>): Promise<void> {
    await this.abrirAbaPin();
    await this.digitarPin(perfil.pin);
  }

  /** Abre o app já autenticado por PIN e espera o shell do perfil aparecer. */
  async entrarEEsperarShell(perfil: Perfil, caminho = '/'): Promise<void> {
    await this.abrir(caminho);
    await this.entrarPorPin(perfil);
    await this.esperarShell(perfil.shellInicial);
  }

  async esperarShell(shell: 'backoffice' | 'kds'): Promise<void> {
    if (shell === 'kds') {
      await expect(this.estacoesKds).toBeVisible();
    } else {
      await expect(this.menuLateral).toBeVisible();
      await expect(this.estacoesKds).toHaveCount(0);
    }
    await expect(this.abaPin).toBeHidden();
  }

  itemDoMenu(rotulo: string): Locator {
    // O texto do item pode vir com um selo numérico ao lado (ex.: "Estoque & PVPS 6").
    return this.menuLateral.getByRole('button', { name: new RegExp(`^${escapar(rotulo)}(\\s|$)`) });
  }

  async abrirModulo(rotulo: string): Promise<void> {
    await this.itemDoMenu(rotulo).click();
  }

  async entrarPorEmail(email: string, senha: string): Promise<void> {
    await this.abaEscritorio.click();
    await this.campoEmail.fill(email);
    await this.campoSenha.fill(senha);
    await this.botaoEntrar.click();
  }

  mensagemDeErro(texto: string | RegExp): Locator {
    return this.page.getByText(texto);
  }

  /** Texto visível da tela inteira; usado para procurar valores em R$. */
  async textoDaTela(): Promise<string> {
    return this.page.locator('body').innerText();
  }
}

function escapar(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&');
}

/** Um valor monetário real na tela, como "R$ 14,50" (ignora o símbolo solto). */
export const PADRAO_VALOR_EM_REAIS = /R\$\s*\d/;

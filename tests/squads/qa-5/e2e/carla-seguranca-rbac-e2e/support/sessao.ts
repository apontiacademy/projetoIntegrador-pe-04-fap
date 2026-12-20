import type { Page } from 'playwright/test';

/**
 * A chave do localStorage tem um prefixo por ambiente (gastrocore_dev_, gastrocore_hml_ ou gastrocore_prd_,
 * ver src/config/environment.ts). Como o Lab pode ser publicado com qualquer um deles, os testes procuram
 * a chave pelo SUFIXO em vez de assumir o prefixo.
 */
export interface SessaoGravada {
  id?: string;
  email?: string;
  role?: string;
  pin?: string;
  password?: string;
  isMasterAdmin?: boolean;
  [campo: string]: unknown;
}

export async function lerSessao(page: Page): Promise<SessaoGravada | null> {
  return page.evaluate(() => {
    const chave = Object.keys(localStorage).find((k) => k.endsWith('current_session_user'));
    if (!chave) return null;
    try {
      return JSON.parse(localStorage.getItem(chave) ?? 'null');
    } catch {
      return null;
    }
  });
}

/** Reescreve a sessão salva (simula alguém mexendo no DevTools). Retorna false se não havia sessão. */
export async function adulterarSessao(page: Page, alteracoes: Record<string, unknown>): Promise<boolean> {
  return page.evaluate((alt) => {
    const chave = Object.keys(localStorage).find((k) => k.endsWith('current_session_user'));
    if (!chave) return false;
    const atual = JSON.parse(localStorage.getItem(chave) ?? '{}');
    localStorage.setItem(chave, JSON.stringify({ ...atual, ...alt }));
    return true;
  }, alteracoes);
}

/**
 * Cadastra usuários só no navegador do teste (lista "registered_users_list" do authService), antes de a
 * página carregar. Não escreve nada no Supabase nem em outro navegador. Grava nos três prefixos de ambiente.
 */
export async function semearUsuariosLocais(page: Page, usuarios: Array<Record<string, unknown>>): Promise<void> {
  await page.addInitScript((lista) => {
    for (const prefixo of ['gastrocore_dev_', 'gastrocore_hml_', 'gastrocore_prd_']) {
      localStorage.setItem(`${prefixo}registered_users_list`, JSON.stringify(lista));
    }
  }, usuarios);
}

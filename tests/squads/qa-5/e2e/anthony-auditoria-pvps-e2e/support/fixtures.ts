import { test as base, expect, type Browser, type BrowserContext, type BrowserContextOptions } from 'playwright/test';
import { LoginPage } from '../pages/login.page';
import { BancoSimulado } from './banco-simulado';
import { calendarioNoFuso, type Calendario } from './datas';

/** Perfis usados pelos testes deste item. Cada um vem de um par de variáveis do .env.local. */
export type Perfil = 'nutricionista' | 'estoquista';

const VARIAVEIS_DO_PERFIL: Record<Perfil, { email: string; senha: string }> = {
  nutricionista: { email: 'E2E_NUTRICIONISTA_EMAIL', senha: 'E2E_NUTRICIONISTA_PASSWORD' },
  estoquista: { email: 'E2E_BACKOFFICE_EMAIL', senha: 'E2E_BACKOFFICE_PASSWORD' },
};

type SessaoSalva = Awaited<ReturnType<BrowserContext['storageState']>>;

/** Usuário logado, como a aplicação guarda no navegador. */
export interface UsuarioDaSessao {
  role: string;
  /** Unidade do usuário ("all" quando ele vê todas). A tela de cardápio só mostra essa unidade. */
  unitId: string;
}

/** Lê o usuário logado da sessão salva (a aplicação guarda em localStorage, chave "..._current_session_user"). */
function usuarioDa(sessao: BrowserContextOptions['storageState']): UsuarioDaSessao {
  const itens = typeof sessao === 'object' ? sessao.origins.flatMap((origem) => origem.localStorage) : [];
  const item = itens.find((i) => i.name.endsWith('current_session_user'));
  if (!item) {
    throw new Error('A sessão salva não tem o usuário logado (chave "current_session_user" no localStorage).');
  }
  return JSON.parse(item.value) as UsuarioDaSessao;
}

/**
 * Faz o login do perfil num contexto separado e devolve a sessão (cookies e localStorage), sem salvar
 * arquivo: ela fica só na memória do worker. O banco simulado também vale aqui, para nem o login gravar.
 */
async function entrarComo(browser: Browser, perfil: Perfil, opcoes: BrowserContextOptions): Promise<SessaoSalva> {
  const variaveis = VARIAVEIS_DO_PERFIL[perfil];
  const email = process.env[variaveis.email];
  const senha = process.env[variaveis.senha];
  if (!email || !senha) {
    throw new Error(
      `Defina ${variaveis.email} e ${variaveis.senha} no arquivo tests/squads/qa-5/.env.local (as mesmas variáveis da Sprint 2).`
    );
  }

  const contexto = await browser.newContext(opcoes);
  try {
    await BancoSimulado.instalar(contexto);
    const page = await contexto.newPage();
    const login = new LoginPage(page);
    await login.abrir();
    await login.entrar(email, senha);
    await expect(login.botaoEntrar).toBeHidden();
    await expect(page.getByRole('navigation')).toBeVisible();

    const sessao = await contexto.storageState();
    // Confere o perfil: credenciais de outro perfil no .env.local virariam falhas confusas nos testes.
    const { role } = usuarioDa(sessao);
    if (role !== perfil) {
      throw new Error(`O login de ${variaveis.email} entrou com o perfil "${role}", e não "${perfil}".`);
    }
    return sessao;
  } finally {
    await contexto.close();
  }
}

interface FixturesDoTeste {
  /** Perfil com que o teste entra. Escolha com test.use({ perfil: 'nutricionista' }). */
  perfil: Perfil;
  /** Usuário logado (perfil e unidade). */
  usuario: UsuarioDaSessao;
  /** Banco simulado, instalado antes de qualquer página abrir (ver banco-simulado.ts). */
  banco: BancoSimulado;
  /** Datas relativas a hoje, no fuso do navegador dos testes. */
  calendario: Calendario;
}

interface FixturesDoWorker {
  /** Sessão de cada perfil: o login é feito uma vez por worker e reaproveitado pelos testes. */
  sessaoDo: (perfil: Perfil) => Promise<SessaoSalva>;
}

/**
 * Login por perfil sem setup nem arquivo de sessão. É o padrão "um login por worker" do Playwright:
 * cada perfil entra uma vez por worker, e cada teste começa num contexto novo já logado.
 */
export const test = base.extend<FixturesDoTeste, FixturesDoWorker>({
  perfil: ['estoquista', { option: true }],

  sessaoDo: [
    async ({ browser }, use, workerInfo) => {
      // Fixtures de worker não recebem as opções do teste (baseURL, fuso...), então vêm do projeto.
      const { baseURL, locale, timezoneId, viewport, userAgent } = workerInfo.project.use;
      const opcoes: BrowserContextOptions = { baseURL, locale, timezoneId, viewport, userAgent, serviceWorkers: 'block' };
      const sessoes = new Map<Perfil, Promise<SessaoSalva>>();
      await use((perfil) => {
        let sessao = sessoes.get(perfil);
        if (!sessao) {
          sessao = entrarComo(browser, perfil, opcoes);
          sessoes.set(perfil, sessao);
        }
        return sessao;
      });
    },
    { scope: 'worker' },
  ],

  storageState: async ({ perfil, sessaoDo }, use) => {
    await use(await sessaoDo(perfil));
  },

  usuario: async ({ storageState }, use) => {
    await use(usuarioDa(storageState));
  },

  banco: [
    async ({ context }, use) => {
      await use(await BancoSimulado.instalar(context));
    },
    { auto: true },
  ],

  calendario: async ({ timezoneId }, use) => {
    await use(calendarioNoFuso(timezoneId ?? 'America/Sao_Paulo'));
  },
});

export { expect };

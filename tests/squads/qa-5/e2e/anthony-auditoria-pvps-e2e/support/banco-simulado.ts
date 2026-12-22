import type { BrowserContext, Route } from 'playwright/test';

/** Uma linha de tabela do Supabase, com os nomes de coluna do banco (date_str, current_stock...). */
export type Linha = Record<string, unknown>;

/** Uma gravação que a aplicação tentou fazer e que o teste respondeu sem enviar ao banco. */
interface Gravacao {
  metodo: string;
  /** Tabela do Supabase, como "daily_menu_plans" ou "stock_movements". */
  tabela: string;
  /** Linhas enviadas no corpo (o upsert pode mandar uma ou várias). */
  linhas: Linha[];
}

const METODOS_DE_LEITURA = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Banco simulado no navegador, para os testes não gravarem nada no banco do Lab.
 *
 * Por quê: o Lab lê e grava no Supabase de homologação (HML), que é compartilhado com todas as
 * equipes, e a QA Leader ainda não liberou os testes E2E a gravar lá. Então:
 *  - toda gravação (POST, PATCH, PUT, DELETE) para a API REST é respondida aqui com sucesso e
 *    guardada para conferência, sem sair do navegador;
 *  - as leituras vão ao banco de verdade, e o teste pode acrescentar linhas simuladas a uma tabela
 *    (cardápios e insumos com datas e lotes sob medida para cada cenário).
 *
 * A regra testada (trava de auditoria e baixa PVPS) roda inteira no navegador; o banco só guarda o
 * resultado. Por isso simular as gravações não muda o que está sendo testado.
 */
export class BancoSimulado {
  private readonly linhasSimuladas = new Map<string, Linha[]>();
  private readonly gravacoes: Gravacao[] = [];

  /** Intercepta a API REST do Supabase em todas as páginas do contexto. Chame antes de abrir a página. */
  static async instalar(contexto: BrowserContext): Promise<BancoSimulado> {
    const banco = new BancoSimulado();
    await contexto.route('**/rest/v1/**', (route) => banco.responder(route));
    return banco;
  }

  /** Acrescenta linhas simuladas ao que o banco devolve para uma tabela. Chame antes de abrir a página. */
  simular(tabela: string, linhas: Linha[]): void {
    this.linhasSimuladas.set(tabela, [...(this.linhasSimuladas.get(tabela) ?? []), ...linhas]);
  }

  /** Linhas que a aplicação tentou gravar numa tabela (respondidas aqui, sem ir ao banco). */
  gravadasEm(tabela: string): Linha[] {
    return this.gravacoes.filter((g) => g.tabela === tabela).flatMap((g) => g.linhas);
  }

  /**
   * Espera até `limiteMs` por alguma gravação na tabela e devolve as que houve (lista vazia se nenhuma).
   * Serve para afirmar que algo NÃO foi gravado: sem essa espera, a conferência poderia rodar antes
   * de a requisição sair do navegador e passar por engano.
   */
  async aguardarGravacoesEm(tabela: string, limiteMs: number): Promise<Linha[]> {
    const fim = Date.now() + limiteMs;
    while (this.gravadasEm(tabela).length === 0 && Date.now() < fim) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return this.gravadasEm(tabela);
  }

  private async responder(route: Route): Promise<void> {
    const requisicao = route.request();
    const metodo = requisicao.method();
    const tabela = new URL(requisicao.url()).pathname.split('/rest/v1/')[1] ?? '';

    if (METODOS_DE_LEITURA.has(metodo)) {
      const simuladas = this.linhasSimuladas.get(tabela);
      if (metodo !== 'GET' || !simuladas) {
        await route.fallback();
        return;
      }
      // Busca a resposta real e acrescenta as linhas simuladas. Só listas recebem as linhas:
      // uma busca de registro único (ou uma resposta de erro) segue como veio.
      const resposta = await route.fetch();
      const reais: unknown = await resposta.json();
      await route.fulfill({
        response: resposta,
        json: Array.isArray(reais) ? [...reais, ...simuladas] : reais,
      });
      return;
    }

    this.gravacoes.push({ metodo, tabela, linhas: lerCorpo(requisicao.postData()) });
    // Sucesso sem corpo, como o PostgREST responde com "return=minimal" (o padrão do supabase-js sem
    // .select()). O cabeçalho de CORS é necessário porque a API fica em outro domínio (supabase.co).
    await route.fulfill({
      status: metodo === 'POST' ? 201 : 204,
      headers: { 'access-control-allow-origin': '*' },
    });
  }
}

function lerCorpo(corpo: string | null): Linha[] {
  if (!corpo) return [];
  try {
    const conteudo: unknown = JSON.parse(corpo);
    return (Array.isArray(conteudo) ? conteudo : [conteudo]) as Linha[];
  } catch {
    return [];
  }
}

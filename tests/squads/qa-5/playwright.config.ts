/**
 * Configuração do Playwright do squad QA-5 (uma só para todo o squad).
 *
 * Preparação (uma vez por máquina):
 *   npx playwright install chromium
 *   copie tests/squads/qa-5/.env.example para .env.local, na mesma pasta, e preencha
 *
 * Como rodar, a partir da raiz do repositório:
 *   npx playwright test --config tests/squads/qa-5/playwright.config.ts
 *   (opcionais: --project <nome>, --grep "@smoke", --headed, --ui, --debug)
 *   No PowerShell a tag precisa de aspas: sem elas, o @ é lido como variável.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from 'playwright/test';
import { SESSAO_BACKOFFICE, SESSAO_NUTRICIONISTA } from './e2e/anthony-backoffice-e2e/support/caminhos';

// Pasta desta config (tests/squads/qa-5/). O projeto é "type": "module", então não existe __dirname.
const PASTA_SQUAD = path.dirname(fileURLToPath(import.meta.url));

// Credenciais e URLs ficam no .env.local desta pasta. Ele fica fora do Git (regra ".env*" do .gitignore da raiz).
const arquivoEnv = path.join(PASTA_SQUAD, '.env.local');
if (existsSync(arquivoEnv)) {
  process.loadEnvFile(arquivoEnv);
}

const emCI = Boolean(process.env.CI);
const baseURL = process.env.E2E_BASE_URL ?? 'https://lab.gastrocore.cesic.com.br';

// Trava de segurança: os testes E2E criam e alteram dados, então só rodam no Lab
// ou num servidor local. Outro ambiente só com aprovação da QA Leader.
const HOSTS_PERMITIDOS = ['lab.gastrocore.cesic.com.br', 'localhost', '127.0.0.1'];
const hostAlvo = new URL(baseURL).hostname;
if (!HOSTS_PERMITIDOS.includes(hostAlvo)) {
  throw new Error(
    `E2E_BASE_URL aponta para "${hostAlvo}". Os testes E2E só podem rodar em: ${HOSTS_PERMITIDOS.join(', ')}.`
  );
}

export default defineConfig({
  // Cada projeto define a própria pasta de testes (ver "projects" no final).
  // Assim o Playwright nunca lê os testes do Vitest em unit/.
  outputDir: './test-results',

  // Testes em paralelo, mas com poucos workers: o Lab é compartilhado com as outras equipes.
  fullyParallel: true,
  workers: emCI ? 1 : 2,

  // No CI: falha se sobrar um test.only e repete até 2 vezes um teste instável.
  // Localmente não repete, para a instabilidade aparecer logo.
  forbidOnly: emCI,
  retries: emCI ? 2 : 0,

  // Tempos pensados para um ambiente remoto (o Lab), não para localhost.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  globalTimeout: emCI ? 20 * 60_000 : undefined,

  // "list" mostra o andamento no terminal; o relatório HTML é a evidência da execução.
  reporter: emCI
    ? [['github'], ['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],

  use: {
    baseURL,

    // Mesmo idioma e fuso da operação real. O fuso fixo evita diferenças de data
    // entre máquinas e o CI (como o -0 de vencimento visto na Sprint 1).
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',

    actionTimeout: 15_000,
    navigationTimeout: 30_000,

    // Evidências só quando algo falha, para não pesar as execuções verdes.
    // Localmente não há nova tentativa, por isso o trace usa "retain-on-failure" fora do CI.
    trace: emCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      // Contratos PostgREST do Supabase HML; não precisa iniciar navegador.
      name: 'api-contracts',
      testDir: './api',
      testMatch: 'supabase-contracts.spec.ts',
    },
    {
      // Fluxo feliz integrado do Backoffice autenticado como Admin Lab.
      name: 'e2e-happy-path-backoffice',
      testDir: './e2e',
      testMatch: 'backoffice.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // Fluxos operacionais de KDS, balança GN e termometria no Lab.
      name: 'e2e-happy-path-kds',
      testDir: './e2e',
      testMatch: 'kds.spec.ts',
      testIgnore: '**/kalleby-KDS-Producao-E2E/**',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // Faz o login do Backoffice (perfil estoquista) uma vez e salva a sessão para os testes do Backoffice.
      name: 'setup-backoffice',
      testDir: './e2e/anthony-backoffice-e2e/setup',
      testMatch: 'backoffice.setup.ts',
      use: {
        ...devices['Desktop Chrome'],
        // O trace grava o que é digitado, inclusive a senha. Por isso fica desligado aqui.
        trace: 'off',
      },
    },
    {
      // Caminhos felizes do Backoffice (Integrante 3) com o perfil estoquista.
      name: 'e2e-backoffice',
      testDir: './e2e/anthony-backoffice-e2e/specs',
      testMatch: '**/*.spec.ts',
      // As fichas técnicas precisam de outro perfil e rodam no projeto da nutricionista, abaixo.
      testIgnore: 'fichas-tecnicas.spec.ts',
      dependencies: ['setup-backoffice'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: SESSAO_BACKOFFICE,
      },
    },
    {
      // Login do Backoffice com o perfil nutricionista (o estoquista não vê as fichas técnicas).
      name: 'setup-nutricionista',
      testDir: './e2e/anthony-backoffice-e2e/setup',
      testMatch: 'nutricionista.setup.ts',
      use: {
        ...devices['Desktop Chrome'],
        trace: 'off',
      },
    },
    {
      // Caminhos felizes das fichas técnicas (Integrante 3) com o perfil nutricionista.
      name: 'e2e-backoffice-nutricionista',
      testDir: './e2e/anthony-backoffice-e2e/specs',
      testMatch: 'fichas-tecnicas.spec.ts',
      dependencies: ['setup-nutricionista'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: SESSAO_NUTRICIONISTA,
      },
    },
<<<<<<< HEAD
=======
    {
      // Caminhos felizes do KDS e Produção (Kalleby).
      name: 'e2e-kds',
      testDir: './e2e/kalleby-KDS-Producao-E2E/specs',
      testMatch: '**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // Segurança, RBAC e PIN (Integrante 5). Cada teste entra por PIN no próprio contexto: sem setup nem sessão salva.
      name: 'e2e-seguranca',
      testDir: './e2e/carla-seguranca-rbac-e2e/specs',
      testMatch: '**/*.spec.ts',
      grep: /^(?!.*@mobile)/,
      use: {
        ...devices['Desktop Chrome'],
        // O trace grava o que é digitado. Aqui só digitamos PINs e senhas de teste inválidas, mas o padrão do squad é não gravar.
        trace: 'off',
      },
    },
    {
      // Os mesmos specs, só os testes marcados com @mobile (viewport 390x844 definido dentro do spec).
      name: 'e2e-seguranca-mobile',
      testDir: './e2e/carla-seguranca-rbac-e2e/specs',
      testMatch: '**/*.spec.ts',
      grep: /@mobile/,
      use: {
        ...devices['Desktop Chrome'],
        trace: 'off',
      },
    },
>>>>>>> ed04c4c (test(qa-5): Add e2e test configurations for security and mobile)
    // Para adicionar o seu projeto: crie a sua pasta em e2e/<nome>-<area>/ (com pages/, setup/,
    // support/ e specs/, como a do Backoffice) e copie um dos itens acima com testDir apontando
    // para ela. Se precisar de outro login, crie um setup próprio que salve a sessão num arquivo
    // próprio dentro de .auth/. Próximo previsto: "e2e-kds" → e2e/<nome>-kds-e2e/, com login por PIN.
    // Os contratos de API (api/) rodam com node:test e não usam esta config.
  ],
});

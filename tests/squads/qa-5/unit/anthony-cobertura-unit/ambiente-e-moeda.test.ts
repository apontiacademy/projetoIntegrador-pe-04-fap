/**
 * Testes unitários da detecção de ambiente e do isolamento do armazenamento
 * (src/config/environment.ts) e da formatação monetária (src/utils/money.ts).
 * Oráculo: regras escritas no próprio environment.ts ("o repositório Lab nunca entra em modo
 * production"; prefixo de storage por ambiente) e o padrão pt-BR para R$.
 * Técnicas: partição de equivalência (variável de ambiente, hostname, porta) e valores
 * representativos de moeda (zero, centavos, milhar, milhão, negativo).
 * O módulo de ambiente é recarregado em cada teste (vi.resetModules), porque ele decide o
 * ambiente uma única vez, no carregamento.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { formatBrl, formatMoney } from '../../../../../src/utils/money';

const carregarAmbiente = async () => {
  vi.resetModules();
  return import('../../../../../src/config/environment');
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('environment.ts - detecção de ambiente e prefixo do armazenamento', () => {
  it('sem variável de ambiente e fora do navegador, o ambiente é desenvolvimento (gastrocore_dev_)', async () => {
    vi.stubEnv('VITE_APP_ENV', '');

    const { ENV_CONFIG, getStorageKey } = await carregarAmbiente();

    expect(ENV_CONFIG.env).toBe('development');
    expect(getStorageKey('units')).toBe('gastrocore_dev_units');
  });

  it.each(['staging', 'hml', 'homologacao', 'HML'])('VITE_APP_ENV="%s" seleciona homologação (gastrocore_hml_)', async (valor) => {
    vi.stubEnv('VITE_APP_ENV', valor);

    const { ENV_CONFIG, getStorageKey } = await carregarAmbiente();

    expect(ENV_CONFIG.env).toBe('staging');
    expect(getStorageKey('units')).toBe('gastrocore_hml_units');
  });

  it.each([
    { hostname: 'hml.gastrocore.cesic.com.br', port: '' },
    { hostname: 'lab.gastrocore.cesic.com.br', port: '' },
    { hostname: 'staging.exemplo.com', port: '' },
    { hostname: 'qa.exemplo.com', port: '' },
    { hostname: 'localhost', port: '3001' },
  ])('no navegador, $hostname:$port seleciona homologação', async ({ hostname, port }) => {
    vi.stubEnv('VITE_APP_ENV', '');
    vi.stubGlobal('window', { location: { hostname, port } });

    const { ENV_CONFIG } = await carregarAmbiente();

    expect(ENV_CONFIG.env).toBe('staging');
  });

  it('localhost:3000 continua em desenvolvimento', async () => {
    vi.stubEnv('VITE_APP_ENV', '');
    vi.stubGlobal('window', { location: { hostname: 'localhost', port: '3000' } });

    const { ENV_CONFIG } = await carregarAmbiente();

    expect(ENV_CONFIG.env).toBe('development');
  });

  it('o repositório Lab nunca entra em modo produção, nem com VITE_APP_ENV=production no domínio de PRD', async () => {
    vi.stubEnv('VITE_APP_ENV', 'production');
    vi.stubGlobal('window', { location: { hostname: 'gastrocore.cesic.com.br', port: '' } });

    const { ENV_CONFIG, getStorageKey } = await carregarAmbiente();

    expect(ENV_CONFIG.isProduction).toBe(false);
    expect(getStorageKey('units')).not.toContain('_prd_');
  });

  it('homologação é sinalizada como QA e permite reset de demonstração', async () => {
    vi.stubEnv('VITE_APP_ENV', 'hml');

    const { ENV_CONFIG } = await carregarAmbiente();

    expect(ENV_CONFIG).toMatchObject({ badgeText: 'HOMOLOGAÇÃO / QA', isStaging: true, allowDemoReset: true });
  });
});

describe('money.ts - formatação de R$ no padrão pt-BR', () => {
  // O Intl usa espaço não separável entre "R$" e o número; normalizamos para comparar.
  const normalizar = (texto: string) => texto.replace(/[\u00a0\u202f]/g, ' ');

  it.each([
    { valor: 0, esperado: 'R$ 0,00' },
    { valor: 0.5, esperado: 'R$ 0,50' },
    { valor: 14.5, esperado: 'R$ 14,50' },
    { valor: 1234.5, esperado: 'R$ 1.234,50' },
    { valor: 1234567.891, esperado: 'R$ 1.234.567,89' },
    { valor: -15.5, esperado: '-R$ 15,50' },
  ])('formatBrl($valor) = "$esperado"', ({ valor, esperado }) => {
    expect(normalizar(formatBrl(valor))).toBe(esperado);
  });

  it('formatMoney produz o mesmo texto que formatBrl', () => {
    for (const valor of [0, 18.9, 1234.5, -3]) {
      expect(formatMoney(valor)).toBe(formatBrl(valor));
    }
  });
});

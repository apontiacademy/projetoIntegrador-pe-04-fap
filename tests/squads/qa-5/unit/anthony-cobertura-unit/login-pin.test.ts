// @vitest-environment jsdom
/**
 * Testes unitários do login por PIN do KDS (src/services/authService.ts -> loginWithPin).
 * Oráculo: SRS v5.0 RF-004 "Login por PIN de 4 dígitos, bloqueio de isMasterAdmin,
 * cooldown de 60s após 5 erros".
 * Técnicas: análise de valor-limite (3/4/5 caracteres, 4/5 erros, 59,999 s/60 s) e
 * relógio simulado (vi.useFakeTimers) para não esperar 60 s de verdade.
 * Os usuários e PINs abaixo são fictícios (mock de defaultUsers): nenhum PIN real fica no repositório.
 *
 * Convenção: it = regra confirmada | it.fails = divergência com a especificação (ID em COBERTURA.md)
 * Cenários de negócio: tests/squads/qa-5/gherkin/carla-backoffice-gherkin/login-pin.feature
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../../../../src/data/defaultUsers', () => ({
  defaultUsers: [
    { id: 'u-coz', email: 'cozinheiro.teste@exemplo.com', name: 'Cozinheiro Teste', role: 'cozinheiro', password: 'senha-coz', pin: '1111', unitId: 'IND-01' },
    { id: 'u-ger', email: 'gerente.teste@exemplo.com', name: 'Gerente Teste', role: 'gerente', password: 'senha-ger', pin: '2222', unitId: 'IND-01' },
    { id: 'u-master', email: 'master.teste@exemplo.com', name: 'Master Teste', role: 'admin', password: 'senha-master', pin: '9999', isMasterAdmin: true },
  ],
}));

vi.mock('../../../../../src/services/supabaseClient', () => ({ supabase: null, isSupabaseConfigured: false }));

import { authService } from '../../../../../src/services/authService';
import { getStorageKey } from '../../../../../src/config/environment';

const PIN_COZINHEIRO = '1111';
const PIN_GERENTE = '2222';
const PIN_MASTER = '9999';
const PIN_INEXISTENTE = '0000';

const MSG_FORMATO = 'Informe o PIN operacional de 4 dígitos.';
const MSG_NAO_RECONHECIDO = 'PIN operacional não reconhecido. Verifique com o gerente da unidade.';
const msgBloqueio = (segundos: number) => `Muitas tentativas inválidas. Aguarde ${segundos}s para tentar novamente.`;

const INICIO = new Date('2026-12-20T12:00:00.000Z').getTime();

const lerTentativas = () => JSON.parse(sessionStorage.getItem(getStorageKey('pin_attempts_v1')) ?? 'null');
const lerSessao = () => JSON.parse(localStorage.getItem(getStorageKey('current_session_user')) ?? 'null');

async function errarPin(vezes: number) {
  for (let i = 0; i < vezes; i++) {
    await expect(authService.loginWithPin(PIN_INEXISTENTE)).rejects.toThrow(MSG_NAO_RECONHECIDO);
  }
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('loginWithPin - formato do PIN (valor-limite)', () => {
  it.each(['', '    ', '1', '111'])('PIN "%s" (menos de 4 caracteres) pede o PIN de 4 dígitos', async (pin) => {
    await expect(authService.loginWithPin(pin)).rejects.toThrow(MSG_FORMATO);
  });

  it('PIN curto não conta como tentativa inválida para o bloqueio', async () => {
    for (let i = 0; i < 6; i++) {
      await expect(authService.loginWithPin('11')).rejects.toThrow(MSG_FORMATO);
    }

    expect(lerTentativas()).toBeNull();
    await expect(authService.loginWithPin(PIN_COZINHEIRO)).resolves.toMatchObject({ role: 'cozinheiro' });
  });

  it('espaços nas pontas do PIN são ignorados', async () => {
    await expect(authService.loginWithPin(` ${PIN_COZINHEIRO} `)).resolves.toMatchObject({ id: 'u-coz' });
  });

  it('comportamento atual (dúvida D-01): PIN com 5 dígitos não é barrado pelo formato e conta como erro', async () => {
    // O SRS fala em "PIN de 4 dígitos"; o código só barra menos de 4 (o teclado da tela limita a 4).
    await expect(authService.loginWithPin('11110')).rejects.toThrow(MSG_NAO_RECONHECIDO);
    expect(lerTentativas()).toEqual({ count: 1, lockedUntil: 0 });
  });
});

describe('loginWithPin - autenticação', () => {
  it('PIN válido autentica o perfil e grava a sessão', async () => {
    const usuario = await authService.loginWithPin(PIN_COZINHEIRO);

    expect(usuario).toMatchObject({ id: 'u-coz', role: 'cozinheiro' });
    expect(lerSessao()).toMatchObject({ id: 'u-coz' });
  });

  it('perfil de Backoffice também autentica pelo PIN', async () => {
    await expect(authService.loginWithPin(PIN_GERENTE)).resolves.toMatchObject({ role: 'gerente' });
  });

  it('PIN inexistente é recusado com a mensagem oficial e não abre sessão', async () => {
    await expect(authService.loginWithPin(PIN_INEXISTENTE)).rejects.toThrow(MSG_NAO_RECONHECIDO);
    expect(lerSessao()).toBeNull();
  });

  it('conta isMasterAdmin nunca autentica por PIN, mesmo com o PIN dela', async () => {
    await expect(authService.loginWithPin(PIN_MASTER)).rejects.toThrow(MSG_NAO_RECONHECIDO);
    expect(lerSessao()).toBeNull();
  });

  it('tentativa com o PIN da conta Master conta como erro para o bloqueio', async () => {
    await expect(authService.loginWithPin(PIN_MASTER)).rejects.toThrow(MSG_NAO_RECONHECIDO);
    expect(lerTentativas()).toEqual({ count: 1, lockedUntil: 0 });
  });
});

describe('loginWithPin - bloqueio de 60 s após 5 erros (RF-004)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(INICIO);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('4 erros seguidos ainda não bloqueiam: o PIN válido entra', async () => {
    await errarPin(4);

    expect(lerTentativas()).toEqual({ count: 4, lockedUntil: 0 });
    await expect(authService.loginWithPin(PIN_COZINHEIRO)).resolves.toMatchObject({ role: 'cozinheiro' });
  });

  it('o 5º erro aciona o bloqueio: até o PIN válido é recusado com "Aguarde 60s"', async () => {
    await errarPin(5);

    expect(lerTentativas()).toEqual({ count: 0, lockedUntil: INICIO + 60_000 });
    await expect(authService.loginWithPin(PIN_COZINHEIRO)).rejects.toThrow(msgBloqueio(60));
    expect(lerSessao()).toBeNull();
  });

  it.each([
    { decorridoMs: 1_000, segundos: 59 },
    { decorridoMs: 30_000, segundos: 30 },
    { decorridoMs: 59_000, segundos: 1 },
    { decorridoMs: 59_999, segundos: 1 },
  ])('após $decorridoMs ms ainda está bloqueado e mostra "Aguarde $segundos s"', async ({ decorridoMs, segundos }) => {
    await errarPin(5);
    vi.setSystemTime(INICIO + decorridoMs);

    await expect(authService.loginWithPin(PIN_COZINHEIRO)).rejects.toThrow(msgBloqueio(segundos));
  });

  it('aos 60 s exatos o bloqueio termina e o PIN válido entra', async () => {
    await errarPin(5);
    vi.setSystemTime(INICIO + 60_000);

    await expect(authService.loginWithPin(PIN_COZINHEIRO)).resolves.toMatchObject({ role: 'cozinheiro' });
    expect(lerTentativas()).toBeNull();
  });

  it('tentativas durante o bloqueio não estendem o prazo', async () => {
    await errarPin(5);
    vi.setSystemTime(INICIO + 30_000);
    await expect(authService.loginWithPin(PIN_INEXISTENTE)).rejects.toThrow(msgBloqueio(30));

    vi.setSystemTime(INICIO + 60_000);
    await expect(authService.loginWithPin(PIN_COZINHEIRO)).resolves.toMatchObject({ role: 'cozinheiro' });
  });

  it('depois do bloqueio o contador recomeça do zero: 4 novos erros não bloqueiam', async () => {
    await errarPin(5);
    vi.setSystemTime(INICIO + 60_000);

    await errarPin(4);
    await expect(authService.loginWithPin(PIN_COZINHEIRO)).resolves.toMatchObject({ role: 'cozinheiro' });
  });

  it('um PIN válido zera o contador de erros', async () => {
    await errarPin(4);
    await authService.loginWithPin(PIN_COZINHEIRO);
    authService.logout();

    await errarPin(4);
    await expect(authService.loginWithPin(PIN_COZINHEIRO)).resolves.toMatchObject({ role: 'cozinheiro' });
  });

  it.fails('[QA5-ANT-05] o bloqueio de 60 s não pode ser contornado abrindo outra aba', async () => {
    // O contador fica no sessionStorage, que é separado por aba: uma aba nova começa sem bloqueio.
    await errarPin(5);
    sessionStorage.clear(); // equivale a abrir o Lab em uma aba nova

    await expect(authService.loginWithPin(PIN_COZINHEIRO)).rejects.toThrow('Muitas tentativas inválidas');
  });
});

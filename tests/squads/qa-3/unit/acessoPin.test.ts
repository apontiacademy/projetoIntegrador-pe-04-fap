import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultUsers } from '../../../../src/data/defaultUsers';
import { defaultRolePermissions, getRoleCapabilities } from '../../../../src/data/permissionsData';
import { authService } from '../../../../src/services/authService';

// Impede que o teste crie conexão com o Supabase.
vi.mock('../../../../src/services/supabaseClient', () => ({
  supabase: null,
  isSupabaseConfigured: false,
}));

// Armazenamento em memória, pois o Node não é um navegador.
function memoria() {
  const dados = new Map<string, string>();
  return {
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
  };
}

// Os PINs são lidos em tempo de execução, sem cópia no arquivo de teste.
function usuario(nome: string) {
  const encontrado = defaultUsers.find((u) => u.name === nome);
  if (!encontrado?.pin) throw new Error(`Usuário de teste sem cadastro ou PIN: ${nome}`);
  return { ...encontrado, pin: encontrado.pin };
}

function pinInexistente() {
  const usados = new Set(defaultUsers.map((u) => u.pin));
  for (let n = 0; n <= 9999; n++) {
    const pin = String(n).padStart(4, '0');
    if (!usados.has(pin)) return pin;
  }
  throw new Error('Não há PIN livre para o teste.');
}

beforeEach(() => {
  vi.stubGlobal('localStorage', memoria());
  vi.stubGlobal('sessionStorage', memoria());
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('sigilo financeiro por perfil', () => {
  it('P1 mantém "ver custos" desativado para o cozinheiro na matriz padrão', () => {
    expect(defaultRolePermissions.cozinheiro.verCustosFinanceiros).toBe(false);
  });

  it.each(['Chef Antônio Silva', 'Larissa Gomes'])('P2 nega acesso financeiro a %s', (nome) => {
    const user = usuario(nome);
    const acesso = getRoleCapabilities(user, user.role, defaultRolePermissions);
    expect(acesso.canViewFinancials).toBe(false);
    expect(acesso.isFloorOnlyRole).toBe(true);
    expect(acesso.canSwitchUnits).toBe(false);
  });

  it('P3 permite acesso financeiro à Helena', () => {
    const user = usuario('Helena Tavares');
    const acesso = getRoleCapabilities(user, user.role, defaultRolePermissions);
    expect(acesso.canViewFinancials).toBe(true);
  });
});

describe('acesso por PIN', () => {
  it.each([
    { nome: 'Chef Antônio Silva', perfil: 'cozinheiro', unidade: 'unit-industrial' },
    { nome: 'Larissa Gomes', perfil: 'atendente', unidade: 'unit-escolar' },
  ])('L1 identifica $nome com perfil e unidade corretos', async ({ nome, perfil, unidade }) => {
    const logado = await authService.loginWithPin(usuario(nome).pin);
    expect(logado).toMatchObject({ name: nome, role: perfil, unitId: unidade });
    expect(authService.getCurrentUser()).toMatchObject({ name: nome, unitId: unidade });
  });

  it('L2 atualiza a sessão ao trocar de Antônio para Larissa', async () => {
    await authService.loginWithPin(usuario('Chef Antônio Silva').pin);
    await authService.loginWithPin(usuario('Larissa Gomes').pin);
    expect(authService.getCurrentUser()).toMatchObject({
      name: 'Larissa Gomes',
      unitId: 'unit-escolar',
    });
  });

  it('L3 recusa PIN não cadastrado e mantém a sessão anterior', async () => {
    await authService.loginWithPin(usuario('Chef Antônio Silva').pin);
    await expect(authService.loginWithPin(pinInexistente())).rejects.toThrow('não reconhecido');
    expect(authService.getCurrentUser()?.name).toBe('Chef Antônio Silva');
  });

  // Regra observada no código; não consta nas orientações da opção 4.
  it('L4 bloqueia por 60 segundos após cinco tentativas inválidas', async () => {
    vi.useFakeTimers();
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      await expect(authService.loginWithPin(pinInexistente())).rejects.toThrow('não reconhecido');
    }
    const { pin } = usuario('Chef Antônio Silva');
    await expect(authService.loginWithPin(pin)).rejects.toThrow('Muitas tentativas');
    vi.advanceTimersByTime(60_001);
    await expect(authService.loginWithPin(pin)).resolves.toMatchObject({
      name: 'Chef Antônio Silva',
    });
  });
});

// @vitest-environment jsdom
/**
 * Testes unitários do login por e-mail e do cadastro (src/services/authService.ts ->
 * login, createUser, getCurrentUser, logout, getAvailableUsers).
 * Oráculo: cenários da aba "Escritório" em login-pin.feature e as mensagens do próprio código.
 * Técnicas: partição de equivalência (usuário padrão, usuário do banco, inexistente),
 * valor-limite (nome 1/2 caracteres, senha 3/4 caracteres) e dublê do Supabase (vi.mock),
 * para nenhum teste acessar a rede ou gravar no HML.
 * Usuários, senhas e PINs abaixo são fictícios.
 *
 * Convenção: it = regra confirmada | [RISCO] = comportamento atual que representa risco de
 * segurança, sem regra no SRS; o teste prova que ele existe (ID em COBERTURA.md)
 * Cenários de negócio: tests/squads/qa-5/gherkin/carla-backoffice-gherkin/login-pin.feature
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const supabaseFalso = vi.hoisted(() => {
  const estado = {
    resposta: { data: null as Record<string, unknown> | null, error: null as unknown },
    lancarErro: false,
    upserts: [] as Record<string, unknown>[],
  };
  const consulta = {
    select: () => consulta,
    eq: () => consulta,
    maybeSingle: async () => {
      if (estado.lancarErro) throw new Error('falha de rede simulada');
      return estado.resposta;
    },
  };
  const cliente = {
    from: () => ({
      select: () => consulta,
      upsert: async (linha: Record<string, unknown>) => {
        estado.upserts.push(linha);
        return { error: null };
      },
      delete: () => ({ eq: async () => ({ error: null }) }),
    }),
  };
  return { estado, cliente };
});

vi.mock('../../../../../src/services/supabaseClient', () => ({
  supabase: supabaseFalso.cliente,
  isSupabaseConfigured: true,
}));

vi.mock('../../../../../src/data/defaultUsers', () => ({
  defaultUsers: [
    { id: 'u-admin', email: 'admin@gastrolab.com.br', name: 'Admin Teste', role: 'admin', password: 'senha-admin', pin: '3333', unitId: 'all' },
    { id: 'u-ger', email: 'gerente.teste@exemplo.com', name: 'Gerente Teste', role: 'gerente', password: 'senha-ger', pin: '2222', unitId: 'IND-01' },
  ],
}));

import { authService } from '../../../../../src/services/authService';
import { getRoleCapabilities, defaultRolePermissions } from '../../../../../src/data/permissionsData';
import { getStorageKey } from '../../../../../src/config/environment';

const MSG_SENHA_DEMO = 'Senha incorreta para este perfil de demonstração.';
const MSG_NAO_ENCONTRADO = 'Usuário não encontrado. Verifique o e-mail ou crie uma nova conta.';

const usuarioDoBanco = (dados: Record<string, unknown>) => ({
  id: 'db-1',
  email: 'nutri.banco@exemplo.com',
  full_name: 'Nutri do Banco',
  role: 'nutricionista',
  unit_id: 'HOSP-02',
  password_hash: 'senha-banco',
  ...dados,
});

beforeEach(() => {
  localStorage.clear();
  supabaseFalso.estado.resposta = { data: null, error: null };
  supabaseFalso.estado.lancarErro = false;
  supabaseFalso.estado.upserts = [];
});

describe('login por e-mail - usuários padrão (quando o banco não conhece o e-mail)', () => {
  it('e-mail com maiúsculas e espaços e senha com espaços nas pontas são aceitos', async () => {
    const usuario = await authService.login('  GERENTE.Teste@Exemplo.com  ', '  senha-ger  ');
    expect(usuario).toMatchObject({ id: 'u-ger', role: 'gerente' });
  });

  it('a senha diferencia maiúsculas de minúsculas', async () => {
    await expect(authService.login('gerente.teste@exemplo.com', 'SENHA-GER')).rejects.toThrow(MSG_SENHA_DEMO);
  });

  it('o e-mail legado admin@gastrocore.com.br é aceito como admin@gastrolab.com.br', async () => {
    await expect(authService.login('admin@gastrocore.com.br', 'senha-admin')).resolves.toMatchObject({ id: 'u-admin' });
  });

  it('e-mail não cadastrado é recusado com a mensagem oficial', async () => {
    await expect(authService.login('ninguem@exemplo.com', 'qualquer')).rejects.toThrow(MSG_NAO_ENCONTRADO);
  });

  it('login aceito grava a sessão e logout encerra', async () => {
    await authService.login('gerente.teste@exemplo.com', 'senha-ger');
    expect(authService.getCurrentUser()).toMatchObject({ id: 'u-ger' });

    authService.logout();
    expect(authService.getCurrentUser()).toBeNull();
  });

  it('sessão salva com JSON corrompido não derruba o app: volta sem usuário', () => {
    localStorage.setItem(getStorageKey('current_session_user'), '{corrompido');
    expect(authService.getCurrentUser()).toBeNull();
  });
});

describe('login por e-mail - usuário vindo do banco (Supabase simulado)', () => {
  it('senha igual à cadastrada autentica com perfil e unidade vindos do banco', async () => {
    supabaseFalso.estado.resposta = { data: usuarioDoBanco({}), error: null };

    const usuario = await authService.login('nutri.banco@exemplo.com', 'senha-banco');

    expect(usuario).toMatchObject({ id: 'db-1', role: 'nutricionista', unitId: 'HOSP-02', isMasterAdmin: false });
  });

  it('senha diferente da cadastrada é recusada (a mensagem não revela que o e-mail existe)', async () => {
    supabaseFalso.estado.resposta = { data: usuarioDoBanco({}), error: null };

    await expect(authService.login('nutri.banco@exemplo.com', 'senha-errada')).rejects.toThrow(MSG_NAO_ENCONTRADO);
  });

  it('falha de rede no banco cai no fallback local sem travar o login', async () => {
    supabaseFalso.estado.lancarErro = true;
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await expect(authService.login('gerente.teste@exemplo.com', 'senha-ger')).resolves.toMatchObject({ id: 'u-ger' });
    expect(aviso).toHaveBeenCalledWith('Erro ao consultar usuário no Supabase, tentando fallback local:', expect.any(Error));

    aviso.mockRestore();
  });

  it('[RISCO QA5-ANT-02] usuário do banco sem senha cadastrada entra com qualquer senha', async () => {
    // Comportamento atual: if (!data.password_hash || data.password_hash === cleanPassword)
    supabaseFalso.estado.resposta = { data: usuarioDoBanco({ password_hash: null }), error: null };

    await expect(authService.login('nutri.banco@exemplo.com', 'qualquer-coisa')).resolves.toMatchObject({ id: 'db-1' });
  });

  it('[RISCO QA5-ANT-04] qualquer e-mail com "cesic" vindo do banco vira Master Admin', async () => {
    // Comportamento atual: isMasterAdmin = matchedDefault?.isMasterAdmin || cleanEmail.includes('cesic')
    supabaseFalso.estado.resposta = {
      data: usuarioDoBanco({ email: 'visitante.cesic@exemplo.com', role: 'atendente', password_hash: 'x1x1' }),
      error: null,
    };

    const usuario = await authService.login('visitante.cesic@exemplo.com', 'x1x1');
    const caps = getRoleCapabilities(usuario, usuario.role, defaultRolePermissions);

    expect(usuario.isMasterAdmin).toBe(true);
    expect(caps.canAccessMasterPortal).toBe(true);
  });
});

describe('createUser - cadastro de usuário', () => {
  it.each([
    { caso: 'e-mail sem @', nome: 'Fulano', email: 'fulano.exemplo.com', senha: 'abcd', mensagem: 'Informe um e-mail válido.' },
    { caso: 'nome com 1 caractere', nome: 'F', email: 'fulano@exemplo.com', senha: 'abcd', mensagem: 'O nome deve ter pelo menos 2 caracteres.' },
    { caso: 'senha com 3 caracteres', nome: 'Fulano', email: 'fulano@exemplo.com', senha: 'abc', mensagem: 'A senha deve conter no mínimo 4 caracteres.' },
    { caso: 'e-mail já usado por um perfil padrão', nome: 'Fulano', email: 'GERENTE.teste@exemplo.com', senha: 'abcd', mensagem: 'Este e-mail já pertence a um usuário cadastrado.' },
  ])('recusa $caso', async ({ nome, email, senha, mensagem }) => {
    await expect(authService.createUser(nome, email, senha, 'estoquista')).rejects.toThrow(mensagem);
  });

  it('aceita os limites mínimos (nome com 2 caracteres e senha com 4)', async () => {
    const novo = await authService.createUser('Fu', 'fu@exemplo.com', 'abcd', 'estoquista');
    expect(novo).toMatchObject({ email: 'fu@exemplo.com', role: 'estoquista', unitId: 'all' });
  });

  it('o novo usuário passa a aparecer na lista e pode entrar pelo fallback local', async () => {
    await authService.createUser('Novo Usuário', 'novo@exemplo.com', 'abcd1', 'financeiro');

    expect(authService.getAvailableUsers().map((u) => u.email)).toContain('novo@exemplo.com');
    await expect(authService.login('novo@exemplo.com', 'abcd1')).resolves.toMatchObject({ role: 'financeiro' });
    await expect(authService.login('novo@exemplo.com', 'errada')).rejects.toThrow('Senha incorreta para este usuário.');
  });

  it('unidade "all" é enviada ao banco como unit_id nulo', async () => {
    await authService.createUser('Novo Usuário', 'novo@exemplo.com', 'abcd1', 'financeiro', 'all');
    expect(supabaseFalso.estado.upserts[0]).toMatchObject({ unit_id: null, role: 'financeiro' });
  });

  it('[RISCO QA5-ANT-03] a senha é enviada ao banco em texto puro na coluna password_hash', async () => {
    await authService.createUser('Novo Usuário', 'novo@exemplo.com', 'minha-senha-1', 'estoquista');
    expect(supabaseFalso.estado.upserts[0].password_hash).toBe('minha-senha-1');
  });
});

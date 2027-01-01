/**
 * Testes unitários da matriz RBAC (src/data/permissionsData.ts):
 * getRoleCapabilities e defaultRolePermissions.
 * Oráculo: SRS v5.0, seção 2 "Matriz Oficial de Capacidades & Acesso por Papel".
 * Técnica: tabela de decisão (7 perfis × módulos da matriz do SRS).
 *
 * Convenção usada neste arquivo:
 *   it        -> SRS e código concordam (regra confirmada)
 *   it.fails  -> divergência SRS × código: o teste afirma o SRS e hoje falha de propósito
 *                (achado registrado em COBERTURA.md com o ID entre colchetes)
 *   it.todo   -> dúvida: a célula do SRS não se traduz em uma flag do código
 *   [RISCO]   -> comportamento atual sem regra no SRS que representa risco; o teste prova
 *                que ele existe e a decisão fica com a QA Leader / Tech Lead
 *
 * Cenários de negócio: tests/squads/qa-5/gherkin/carla-backoffice-gherkin/rbac-matriz.feature
 */
import { describe, it, expect } from 'vitest';
import { defaultRolePermissions, getRoleCapabilities } from '../../../../../src/data/permissionsData';
import type { AppUser, ModulePermissions, RolePermissionsMap, UserRole } from '../../../../../src/types';

type ValorSrs = 'Sim' | 'Não' | 'Leitura' | 'Custos' | 'Eventos' | 'Hot Box' | 'Despensa' | 'POP (KDS)' | 'Fila KDS' | 'Sim (kg)';

interface LinhaSrs {
  shell: 'Backoffice+KDS' | 'Backoffice' | 'Somente KDS';
  dashboard: ValorSrs;
  receitas: ValorSrs;
  cardapio: ValorSrs;
  estoque: ValorSrs;
  balanca: ValorSrs;
  hotboxEventos: ValorSrs;
  gestao: ValorSrs;
  reais: ValorSrs;
}

// Matriz copiada literalmente do SRS v5.0, seção 2.
const MATRIZ_SRS: Record<UserRole, LinhaSrs> = {
  admin: { shell: 'Backoffice+KDS', dashboard: 'Sim', receitas: 'Sim', cardapio: 'Sim', estoque: 'Sim', balanca: 'Sim', hotboxEventos: 'Sim', gestao: 'Sim', reais: 'Sim' },
  gerente: { shell: 'Backoffice+KDS', dashboard: 'Sim', receitas: 'Sim', cardapio: 'Sim', estoque: 'Sim', balanca: 'Sim', hotboxEventos: 'Sim', gestao: 'Não', reais: 'Sim' },
  nutricionista: { shell: 'Backoffice+KDS', dashboard: 'Sim', receitas: 'Sim', cardapio: 'Sim', estoque: 'Não', balanca: 'Sim', hotboxEventos: 'Hot Box', gestao: 'Não', reais: 'Não' },
  cozinheiro: { shell: 'Somente KDS', dashboard: 'Não', receitas: 'POP (KDS)', cardapio: 'Fila KDS', estoque: 'Despensa', balanca: 'Sim (kg)', hotboxEventos: 'Não', gestao: 'Não', reais: 'Não' },
  estoquista: { shell: 'Backoffice+KDS', dashboard: 'Não', receitas: 'Não', cardapio: 'Não', estoque: 'Sim', balanca: 'Sim', hotboxEventos: 'Não', gestao: 'Não', reais: 'Não' },
  financeiro: { shell: 'Backoffice', dashboard: 'Sim', receitas: 'Leitura', cardapio: 'Leitura', estoque: 'Custos', balanca: 'Sim', hotboxEventos: 'Eventos', gestao: 'Não', reais: 'Sim' },
  atendente: { shell: 'Somente KDS', dashboard: 'Não', receitas: 'Não', cardapio: 'Fila KDS', estoque: 'Não', balanca: 'Sim (kg)', hotboxEventos: 'Não', gestao: 'Não', reais: 'Não' },
};

const PERFIS = Object.keys(MATRIZ_SRS) as UserRole[];
const PERFIS_DE_CHAO: UserRole[] = ['cozinheiro', 'atendente'];

// Divergências SRS × código (o teste afirma o SRS e hoje falha).
const DIVERGENCIAS: Record<string, string> = {
  'nutricionista|reais': 'QA5-ANT-06',
  'nutricionista|estoque-acesso': 'QA5-ANT-07',
  'nutricionista|eventos': 'QA5-ANT-08',
};

interface Verificacao {
  chave: string;
  descricao: string;
  valorSrs: ValorSrs | LinhaSrs['shell'];
  esperado: boolean;
  obter: (perfil: UserRole) => boolean;
}

const flag = (campo: keyof ModulePermissions) => (perfil: UserRole) => defaultRolePermissions[perfil][campo];
const capacidade = (campo: keyof ReturnType<typeof getRoleCapabilities>) => (perfil: UserRole) =>
  getRoleCapabilities(null, perfil, defaultRolePermissions)[campo];

// Traduz cada célula do SRS em verificações sobre o código. Valores que só fazem sentido
// dentro do KDS (POP, Fila KDS, Despensa, Sim (kg)) não viram flag: ficam no bloco de dúvidas.
function verificacoesDoPerfil(perfil: UserRole): Verificacao[] {
  const srs = MATRIZ_SRS[perfil];
  const chao = PERFIS_DE_CHAO.includes(perfil);
  const lista: Verificacao[] = [
    { chave: 'shell', descricao: 'Shell somente KDS (isFloorOnlyRole)', valorSrs: srs.shell, esperado: srs.shell === 'Somente KDS', obter: capacidade('isFloorOnlyRole') },
    { chave: 'dashboard', descricao: 'Dashboard Executivo (dashboard)', valorSrs: srs.dashboard, esperado: srs.dashboard === 'Sim', obter: flag('dashboard') },
    { chave: 'receitas-edicao', descricao: 'Banco de Receitas: edição (canEditRecipes)', valorSrs: srs.receitas, esperado: srs.receitas === 'Sim', obter: capacidade('canEditRecipes') },
    { chave: 'cardapio-edicao', descricao: 'Planejador de Cardápios: edição (canEditMenu)', valorSrs: srs.cardapio, esperado: srs.cardapio === 'Sim', obter: capacidade('canEditMenu') },
    { chave: 'eventos', descricao: 'Orçamentos e Eventos (orcamentosEventos)', valorSrs: srs.hotboxEventos, esperado: srs.hotboxEventos === 'Sim' || srs.hotboxEventos === 'Eventos', obter: flag('orcamentosEventos') },
    { chave: 'gestao-rbac', descricao: 'Config RBAC (configPermissoes)', valorSrs: srs.gestao, esperado: srs.gestao === 'Sim', obter: flag('configPermissoes') },
    { chave: 'gestao-unidades', descricao: 'Gestão de Unidades (configUnidades)', valorSrs: srs.gestao, esperado: srs.gestao === 'Sim', obter: flag('configUnidades') },
    { chave: 'gestao-unidades-cap', descricao: 'Gestão de Unidades (canManageUnits)', valorSrs: srs.gestao, esperado: srs.gestao === 'Sim', obter: capacidade('canManageUnits') },
    { chave: 'gestao-config-cap', descricao: 'Configurações (canManageSettings)', valorSrs: srs.gestao, esperado: srs.gestao === 'Sim', obter: capacidade('canManageSettings') },
    { chave: 'reais', descricao: 'Visualizar valores em R$ (canViewFinancials)', valorSrs: srs.reais, esperado: srs.reais === 'Sim', obter: capacidade('canViewFinancials') },
  ];

  if (['Sim', 'Leitura', 'Não'].includes(srs.receitas)) {
    lista.push({ chave: 'receitas-acesso', descricao: 'Banco de Receitas: acesso (bancoReceitas)', valorSrs: srs.receitas, esperado: srs.receitas !== 'Não', obter: flag('bancoReceitas') });
  }
  if (['Sim', 'Leitura', 'Não'].includes(srs.cardapio)) {
    lista.push({ chave: 'cardapio-acesso', descricao: 'Planejador de Cardápios: acesso (cardapioPlanejador)', valorSrs: srs.cardapio, esperado: srs.cardapio !== 'Não', obter: flag('cardapioPlanejador') });
  }
  if (['Sim', 'Custos', 'Não'].includes(srs.estoque)) {
    lista.push(
      { chave: 'estoque-acesso', descricao: 'Estoque, Lotes PVPS & Kardex: acesso (comprasEstoque)', valorSrs: srs.estoque, esperado: srs.estoque !== 'Não', obter: flag('comprasEstoque') },
      { chave: 'estoque-edicao', descricao: 'Estoque, Lotes PVPS & Kardex: edição (canEditInventory)', valorSrs: srs.estoque, esperado: srs.estoque === 'Sim', obter: capacidade('canEditInventory') },
    );
  }
  if (srs.balanca === 'Sim') {
    lista.push({ chave: 'balanca', descricao: 'Balança RDC 216 (desperdicioBalança)', valorSrs: srs.balanca, esperado: true, obter: flag('desperdicioBalança') });
  }
  if (!chao) {
    lista.push({ chave: 'hotbox', descricao: 'Expedição Hot Box (hotBoxes)', valorSrs: srs.hotboxEventos, esperado: srs.hotboxEventos === 'Sim' || srs.hotboxEventos === 'Hot Box', obter: flag('hotBoxes') });
  }
  return lista;
}

describe('Matriz RBAC do SRS v5.0 × src/data/permissionsData.ts', () => {
  for (const perfil of PERFIS) {
    describe(`perfil ${perfil}`, () => {
      for (const v of verificacoesDoPerfil(perfil)) {
        const titulo = `${v.descricao}: SRS "${v.valorSrs}" -> ${v.esperado ? 'liberado' : 'bloqueado'}`;
        const idDivergencia = DIVERGENCIAS[`${perfil}|${v.chave}`];
        if (idDivergencia) {
          it.fails(`[${idDivergencia}] ${titulo}`, () => {
            expect(v.obter(perfil)).toBe(v.esperado);
          });
        } else {
          it(titulo, () => {
            expect(v.obter(perfil)).toBe(v.esperado);
          });
        }
      }
    });
  }

  it('a matriz cobre exatamente os 7 perfis do SRS', () => {
    expect(Object.keys(defaultRolePermissions).sort()).toEqual([...PERFIS].sort());
  });
});

describe('Dúvidas: células do SRS sem flag equivalente para os perfis de chão (QA5-ANT-09)', () => {
  // Cozinheiro e atendente vão direto para o KDS (src/App.tsx, getFirstAllowedTab),
  // então estas flags não mudam nada na tela. Falta decidir se devem espelhar o SRS.
  it.todo('cozinheiro - Hot Box: SRS "Não", código hotBoxes = true');
  it.todo('atendente - Balança: SRS "Sim (kg)", código desperdicioBalança = false (a Balança do KDS não usa esta flag)');
  it.todo('atendente - Hot Box: matriz do SRS diz "Não", mas a seção 1 do SRS cita "conferência térmica de salão/Hot Box"; código hotBoxes = true');
});

describe('Regras complementares de getRoleCapabilities', () => {
  const usuario = (dados: Partial<AppUser>): AppUser => ({
    id: 'u-teste',
    email: 'teste@exemplo.com',
    name: 'Usuário de Teste',
    role: 'gerente',
    ...dados,
  });

  it('o painel SaaS (canAccessMasterPortal) só abre para conta isMasterAdmin', () => {
    const adminComum = getRoleCapabilities(usuario({ role: 'admin' }), 'admin', defaultRolePermissions);
    const master = getRoleCapabilities(usuario({ role: 'admin', isMasterAdmin: true }), 'admin', defaultRolePermissions);

    expect(adminComum.canAccessMasterPortal).toBe(false);
    expect(master.canAccessMasterPortal).toBe(true);
  });

  it.each([
    { perfil: 'admin', esperado: true },
    { perfil: 'gerente', esperado: true },
    { perfil: 'nutricionista', esperado: false },
    { perfil: 'cozinheiro', esperado: false },
    { perfil: 'estoquista', esperado: false },
    { perfil: 'financeiro', esperado: false },
    { perfil: 'atendente', esperado: false },
  ] as { perfil: UserRole; esperado: boolean }[])(
    'excluir registros (canDeleteRecords) para $perfil: $esperado (regra do código, sem linha no SRS)',
    ({ perfil, esperado }) => {
      expect(getRoleCapabilities(null, perfil, defaultRolePermissions).canDeleteRecords).toBe(esperado);
    },
  );

  it('gerente preso a uma unidade não troca de unidade (SRS: bloqueado de gestão multi-unidades)', () => {
    const caps = getRoleCapabilities(usuario({ role: 'gerente', unitId: 'IND-01' }), 'gerente', defaultRolePermissions);
    expect(caps.canSwitchUnits).toBe(false);
  });

  it.each([
    { perfil: 'admin', unitId: 'IND-01' },
    { perfil: 'financeiro', unitId: 'IND-01' },
  ] as { perfil: UserRole; unitId: string }[])('$perfil troca de unidade mesmo vinculado a $unitId', ({ perfil, unitId }) => {
    const caps = getRoleCapabilities(usuario({ role: perfil, unitId }), perfil, defaultRolePermissions);
    expect(caps.canSwitchUnits).toBe(true);
  });

  it('as capacidades seguem o mapa de permissões recebido (alteração feita na tela de Permissões)', () => {
    const mapa: RolePermissionsMap = {
      ...defaultRolePermissions,
      gerente: { ...defaultRolePermissions.gerente, verCustosFinanceiros: false, configPermissoes: true },
    };
    const caps = getRoleCapabilities(null, 'gerente', mapa);

    expect(caps.canViewFinancials).toBe(false);
    expect(caps.canManageSettings).toBe(true);
    expect(caps.canManageUnits).toBe(false);
  });

  it('[RISCO QA5-ANT-10] perfil ausente no mapa de permissões herda as permissões do admin', () => {
    // Comportamento atual: perms[role] || defaultRolePermissions.admin (fail-open).
    // O SRS pede bloqueio absoluto de R$ para o cozinheiro.
    const mapaSemCozinheiro = { ...defaultRolePermissions } as Partial<RolePermissionsMap>;
    delete mapaSemCozinheiro.cozinheiro;

    const caps = getRoleCapabilities(null, 'cozinheiro', mapaSemCozinheiro as RolePermissionsMap);

    expect(caps.canViewFinancials).toBe(true);
    expect(caps.canExportReports).toBe(true);
  });
});

/**
 * Os 7 perfis do Lab (SRS v5.0, seção 1, e src/data/defaultUsers.ts).
 * Os PINs são públicos (estão no SRS e na tela de login do Lab), então ficam no código.
 * As SENHAS nunca ficam aqui: vêm do .env.local (ver .env.example).
 */
export type Papel =
  | 'admin'
  | 'gerente'
  | 'nutricionista'
  | 'estoquista'
  | 'financeiro'
  | 'cozinheiro'
  | 'atendente';

export type ItemMenu =
  | 'Painel Geral'
  | 'Cozinhas & Filiais'
  | 'Orçamentos'
  | 'Cardápio & Compras'
  | 'Fichas Técnicas'
  | 'Estoque & PVPS'
  | 'Auditoria de Perdas'
  | 'Expedição Hot Box'
  | 'Configurações & Equipe';

export const TODOS_OS_ITENS_DE_MENU: ItemMenu[] = [
  'Painel Geral',
  'Cozinhas & Filiais',
  'Orçamentos',
  'Cardápio & Compras',
  'Fichas Técnicas',
  'Estoque & PVPS',
  'Auditoria de Perdas',
  'Expedição Hot Box',
  'Configurações & Equipe',
];

export interface Perfil {
  papel: Papel;
  nome: string;
  email: string;
  pin: string;
  /** 'backoffice' = menu lateral (Shell 1); 'kds' = terminal em tela cheia (Shell 2). */
  shellInicial: 'backoffice' | 'kds';
  /** Módulos do menu lateral que o perfil DEVE ver (matriz do código: permissionsData.ts). */
  menuPermitido: ItemMenu[];
  /** canViewFinancials segundo o SISTEMA (permissionsData.ts). */
  vêFinanceiroNoSistema: boolean;
  /** canViewFinancials segundo o SRS v5.0, seção 2. Onde diferir do sistema, é divergência (SEC-03). */
  vêFinanceiroNoSrs: boolean;
}

const gestao: ItemMenu[] = [
  'Painel Geral',
  'Orçamentos',
  'Cardápio & Compras',
  'Fichas Técnicas',
  'Estoque & PVPS',
  'Auditoria de Perdas',
  'Expedição Hot Box',
];

export const PERFIS: Record<Papel, Perfil> = {
  admin: {
    papel: 'admin',
    nome: 'Helena Tavares',
    email: 'admin@gastrolab.com.br',
    pin: '7100',
    shellInicial: 'backoffice',
    menuPermitido: [...TODOS_OS_ITENS_DE_MENU],
    vêFinanceiroNoSistema: true,
    vêFinanceiroNoSrs: true,
  },
  gerente: {
    papel: 'gerente',
    nome: 'Carlos Henrique',
    email: 'gerente@gastrolab.com.br',
    pin: '7200',
    shellInicial: 'backoffice',
    menuPermitido: gestao,
    vêFinanceiroNoSistema: true,
    vêFinanceiroNoSrs: true,
  },
  nutricionista: {
    papel: 'nutricionista',
    nome: 'Dra. Beatriz Moura',
    email: 'nutri@gastrolab.com.br',
    pin: '7300',
    shellInicial: 'backoffice',
    menuPermitido: gestao,
    vêFinanceiroNoSistema: true,
    // SRS v5.0 §2: Nutricionista -> "Visualizar Valores em R$ = Não".
    vêFinanceiroNoSrs: false,
  },
  estoquista: {
    papel: 'estoquista',
    nome: 'Rafael Costa',
    email: 'estoque@gastrolab.com.br',
    pin: '7400',
    shellInicial: 'backoffice',
    menuPermitido: ['Estoque & PVPS', 'Auditoria de Perdas'],
    vêFinanceiroNoSistema: false,
    vêFinanceiroNoSrs: false,
  },
  financeiro: {
    papel: 'financeiro',
    nome: 'Juliana Prado',
    email: 'financeiro@gastrolab.com.br',
    pin: '7500',
    shellInicial: 'backoffice',
    menuPermitido: [
      'Painel Geral',
      'Orçamentos',
      'Cardápio & Compras',
      'Fichas Técnicas',
      'Estoque & PVPS',
      'Auditoria de Perdas',
    ],
    vêFinanceiroNoSistema: true,
    vêFinanceiroNoSrs: true,
  },
  cozinheiro: {
    papel: 'cozinheiro',
    nome: 'Chef Antônio Silva',
    email: 'chef@gastrolab.com.br',
    pin: '8100',
    shellInicial: 'kds',
    menuPermitido: [],
    vêFinanceiroNoSistema: false,
    vêFinanceiroNoSrs: false,
  },
  atendente: {
    papel: 'atendente',
    nome: 'Larissa Gomes',
    email: 'atendente@gastrolab.com.br',
    pin: '8200',
    shellInicial: 'kds',
    menuPermitido: [],
    vêFinanceiroNoSistema: false,
    vêFinanceiroNoSrs: false,
  },
};

export const PAPEIS_BACKOFFICE: Papel[] = ['admin', 'gerente', 'nutricionista', 'estoquista', 'financeiro'];
export const PAPEIS_KDS: Papel[] = ['cozinheiro', 'atendente'];

/** As 4 estações do KDS (src/components/KitchenKioskView.tsx). */
export const ESTACOES_KDS = ['Fila KDS', 'Balança Desperdício', 'Temperatura RDC', 'Despensa Rápida'] as const;

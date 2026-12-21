import type { Linha } from './banco-simulado';
import { diaDaSemana, type Calendario } from './datas';

/**
 * Identificador único dos dados de um teste, no padrão do plano (qa5-<timestamp>). O sufixo aleatório
 * evita repetição entre dois workers que começam no mesmo milissegundo.
 */
export function idDeTeste(): string {
  return `qa5-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Cardápio simulado de um dia e o texto que identifica o cartão dele na tela. */
export interface CardapioSimulado {
  data: string;
  /**
   * Prato principal. Ele não existe entre as fichas técnicas, então o cartão mostra o próprio texto,
   * e ele serve para achar o cartão na tela.
   */
  prato: string;
  linha: Linha;
}

/** Cardápio de almoço de uma data, na unidade do usuário (a tela só mostra os cardápios dessa unidade). */
export function cardapioSimulado(id: string, data: string, unidade: string): CardapioSimulado {
  const prato = `${id} prato de ${data}`;
  return {
    data,
    prato,
    linha: {
      id: `${id}-${data}`,
      unit_id: unidade,
      date_str: data,
      day_of_week: diaDaSemana(data),
      shift: 'Almoço',
      planned_pax: 100,
      price_per_pax_contracted: 15,
      principais_ids: [prato],
      guarnicoes_ids: [],
      bases_ids: [],
      saladas_ids: [],
      molhos_ids: [],
      sobremesas_ids: [],
      bebidas_ids: [],
      dietas_ids: [],
      notes: null,
    },
  };
}

/** Lote de um insumo simulado. A validade é relativa a hoje: negativa para um lote já vencido. */
export interface LoteSimulado {
  numero: string;
  quantidade: number;
  venceEmDias: number;
}

/**
 * Insumo em kg com os lotes na ordem dada. Os campos do próprio insumo (saldo, lote e validade
 * exibidos na tabela) seguem os lotes, como a aplicação faz ao registrar uma entrada.
 */
export function insumoSimulado(calendario: Calendario, nome: string, lotes: LoteSimulado[]): Linha {
  const primeiroAVencer = [...lotes].sort((a, b) => a.venceEmDias - b.venceEmDias)[0];
  const saldo = lotes.reduce((soma, lote) => soma + lote.quantidade, 0);
  return {
    id: nome,
    unit_id: null,
    name: nome,
    item_type: 'alimento',
    category: 'carnes',
    unit: 'kg',
    current_stock: Number(saldo.toFixed(2)),
    min_stock: 1,
    unit_cost: 10,
    supplier: 'Fornecedor QA5',
    brand: 'Marca QA5',
    barcode: null,
    lot_number: primeiroAVencer.numero,
    expiration_date: calendario.daquiA(primeiroAVencer.venceEmDias),
    status: 'normal',
    allergens: [],
    location: null,
    batches: lotes.map((lote) => ({
      id: `${nome}-${lote.numero}`,
      ingredientId: nome,
      lotNumber: lote.numero,
      brand: 'Marca QA5',
      quantity: lote.quantidade,
      initialQuantity: lote.quantidade,
      unitCost: 10,
      expirationDate: calendario.daquiA(lote.venceEmDias),
      receivedDate: calendario.daquiA(-20),
      supplier: 'Fornecedor QA5',
      status: lote.venceEmDias < 0 ? 'vencido' : 'normal',
    })),
  };
}

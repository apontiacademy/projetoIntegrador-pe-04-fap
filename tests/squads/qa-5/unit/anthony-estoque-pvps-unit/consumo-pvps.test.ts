/**
 * Testes unitários de consumeStockPVPS (src/domain/stockRules.ts).
 * Regra: a baixa de estoque sai primeiro do lote que vence primeiro (PVPS).
 * Casos: CT01–CT13 e CT40.
 * Cenários de negócio: tests/squads/qa-5/gherkin/anthony-estoque-pvps-gherkin/saida-pvps.feature
 */
import { describe, it, expect } from 'vitest';
import { consumeStockPVPS } from '../../../../../src/domain/stockRules';
import type { StockBatch } from '../../../../../src/types';

/**
 * Fábrica de lotes: monta um StockBatch completo com valores padrão
 * e deixa cada teste declarar só o que importa para o cenário.
 */
function criarLote(
  dados: Partial<StockBatch> & Pick<StockBatch, 'id' | 'quantity' | 'expirationDate'>
): StockBatch {
  return {
    ingredientId: 'ing-frango',
    lotNumber: `LOTE-${dados.id}`,
    brand: 'Marca Teste',
    initialQuantity: dados.quantity,
    unitCost: 10,
    receivedDate: '2026-11-01',
    supplier: 'Fornecedor Teste',
    status: 'normal',
    ...dados,
  };
}

/**
 * consumeStockPVPS devolve os lotes ORDENADOS POR VALIDADE,
 * então a posição no array não é confiável: sempre buscar pelo id.
 */
function buscarLote(lotes: StockBatch[], id: string): StockBatch {
  const lote = lotes.find((l) => l.id === id);
  if (!lote) throw new Error(`Lote ${id} não encontrado no resultado`);
  return lote;
}

describe('consumeStockPVPS - Baixa de estoque por PVPS', () => {
  describe('Ordem de consumo (PVPS)', () => {
    it('CT01 - consome só o lote que vence primeiro quando o saldo dele é suficiente', () => {
      // Dado: L2 vence antes de L1, mas foi cadastrado depois
      const lotes = [
        criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
      ];

      // Quando: dou baixa de 3 unidades
      const resultado = consumeStockPVPS(lotes, 3);

      // Então: só L2 é baixado; L1 fica intacto
      expect(buscarLote(resultado.updatedBatches, 'L2').quantity).toBe(2);
      expect(buscarLote(resultado.updatedBatches, 'L1').quantity).toBe(10);
      expect(resultado.consumedBatches).toHaveLength(1);
      expect(resultado.consumedBatches[0].batchId).toBe('L2');
      expect(resultado.totalConsumed).toBe(3);
      expect(resultado.remainingShortage).toBe(0);
    });

    it('CT02 - esgota o lote que vence primeiro e continua no próximo', () => {
      // Dado: L2 (5 un) vence antes de L1 (10 un)
      const lotes = [
        criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
      ];

      // Quando: dou baixa de 8 unidades (5 do L2 + 3 do L1)
      const resultado = consumeStockPVPS(lotes, 8);

      // Então: L2 esgota e o restante sai do L1
      const l2 = buscarLote(resultado.updatedBatches, 'L2');
      expect(l2.quantity).toBe(0);
      expect(l2.status).toBe('esgotado');

      const l1 = buscarLote(resultado.updatedBatches, 'L1');
      expect(l1.quantity).toBe(7);
      expect(l1.status).toBe('normal');

      expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L2', 'L1']);
      expect(resultado.consumedBatches.map((c) => c.quantityConsumed)).toEqual([5, 3]);
      expect(resultado.totalConsumed).toBe(8);
      expect(resultado.remainingShortage).toBe(0);
    });

    it('CT05 - respeita o PVPS com três lotes cadastrados fora de ordem', () => {
      // Dado: cadastro na ordem A, B, C — mas a validade é B, C, A
      const lotes = [
        criarLote({ id: 'LA', quantity: 4, expirationDate: '2026-12-30' }),
        criarLote({ id: 'LB', quantity: 4, expirationDate: '2026-12-01' }),
        criarLote({ id: 'LC', quantity: 4, expirationDate: '2026-12-15' }),
      ];

      // Quando: dou baixa de 10 (4 do LB + 4 do LC + 2 do LA)
      const resultado = consumeStockPVPS(lotes, 10);

      // Então: consome na ordem de validade (LB, LC, LA) e sobram 2 no LA
      expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['LB', 'LC', 'LA']);
      expect(resultado.consumedBatches.map((c) => c.quantityConsumed)).toEqual([4, 4, 2]);
      expect(buscarLote(resultado.updatedBatches, 'LA').quantity).toBe(2);
    });

    it('CT06 - ignora lote sem saldo e consome o próximo', () => {
      // Dado: L1 vence antes, mas já está zerado
      const lotes = [
        criarLote({ id: 'L1', quantity: 0, expirationDate: '2026-12-01', status: 'esgotado' }),
        criarLote({ id: 'L2', quantity: 10, expirationDate: '2026-12-10' }),
      ];

      // Quando: dou baixa de 4
      const resultado = consumeStockPVPS(lotes, 4);

      // Então: só L2 é consumido; L1 não aparece na baixa
      expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L2']);
      expect(buscarLote(resultado.updatedBatches, 'L2').quantity).toBe(6);
      expect(buscarLote(resultado.updatedBatches, 'L1').status).toBe('esgotado');
    });
  });

  describe('Limites de saldo e quantidade', () => {
    it('CT03 - zera todos os lotes quando o consumo é igual ao saldo total', () => {
      // Dado: saldo total de 15 (L2 = 5, L1 = 10)
      const lotes = [
        criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
      ];

      // Quando: dou baixa de exatamente 15 (limite: nem sobra, nem falta)
      const resultado = consumeStockPVPS(lotes, 15);

      // Então: todos os lotes ficam zerados e esgotados, sem faltante
      expect(resultado.updatedBatches.map((l) => l.quantity)).toEqual([0, 0]);
      expect(resultado.updatedBatches.map((l) => l.status)).toEqual(['esgotado', 'esgotado']);
      expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L2', 'L1']);
      expect(resultado.totalConsumed).toBe(15);
      expect(resultado.remainingShortage).toBe(0);
    });

    it('CT04 - consome todo o saldo e informa a falta quando o pedido é maior que o estoque', () => {
      // Dado: saldo total de 15 (L2 = 5, L1 = 10)
      const lotes = [
        criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
      ];

      // Quando: peço 16 (1 a mais do que existe — logo acima do limite)
      const resultado = consumeStockPVPS(lotes, 16);

      // Então: entrega tudo o que tem (15) e aponta a falta de 1
      expect(resultado.updatedBatches.map((l) => l.quantity)).toEqual([0, 0]);
      expect(resultado.totalConsumed).toBe(15);
      expect(resultado.remainingShortage).toBe(1);
    });

    it.each([
      { caso: 'CT07', quantidade: 0 },
      { caso: 'CT08', quantidade: -5 },
    ])('$caso - não baixa nada quando a quantidade é $quantidade', ({ quantidade }) => {
      // Dado: saldo total de 15 (L2 = 5, L1 = 10)
      const lotes = [
        criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
      ];

      // Quando: peço uma quantidade inválida
      const resultado = consumeStockPVPS(lotes, quantidade);

      // Então: nenhum lote muda e nada é consumido
      expect(buscarLote(resultado.updatedBatches, 'L2').quantity).toBe(5);
      expect(buscarLote(resultado.updatedBatches, 'L1').quantity).toBe(10);
      expect(resultado.consumedBatches).toEqual([]);
      expect(resultado.totalConsumed).toBe(0);
      expect(resultado.remainingShortage).toBe(0);
    });

    it('CT09 - informa a falta total quando o insumo não tem lotes', () => {
      // Quando: peço 7 de um insumo sem nenhum lote
      const resultado = consumeStockPVPS([], 7);

      // Então: nada é entregue e falta tudo
      expect(resultado.updatedBatches).toEqual([]);
      expect(resultado.consumedBatches).toEqual([]);
      expect(resultado.totalConsumed).toBe(0);
      expect(resultado.remainingShortage).toBe(7);
    });
  });

  describe('Comportamento atual a confirmar (dúvidas)', () => {
    it('CT10 - no empate de validade mantém a ordem de cadastro (comportamento atual, ver D2)', () => {
      // Dado: mesma validade; L1 cadastrado primeiro, mas L2 recebido antes
      const lotes = [
        criarLote({ id: 'L1', quantity: 5, receivedDate: '2026-11-10', expirationDate: '2026-12-10' }),
        criarLote({ id: 'L2', quantity: 5, receivedDate: '2026-11-01', expirationDate: '2026-12-10' }),
      ];

      // Quando: dou baixa de 3
      const resultado = consumeStockPVPS(lotes, 3);

      // Então: sai o L1 (ordem de cadastro); a data de recebimento não desempata
      expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L1']);
      expect(buscarLote(resultado.updatedBatches, 'L1').quantity).toBe(2);
      expect(buscarLote(resultado.updatedBatches, 'L2').quantity).toBe(5);
    });

    it('CT11 - consome o lote vencido antes do válido (comportamento atual, ver D1)', () => {
      // Dado: um lote já vencido (01/11/2026) e um válido (20/12/2026)
      const lotes = [
        criarLote({ id: 'L-VALIDO', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L-VENCIDO', quantity: 5, expirationDate: '2026-11-01' }),
      ];

      // Quando: dou baixa de 3
      const resultado = consumeStockPVPS(lotes, 3);

      // Então: o vencido sai primeiro — a função não recebe a data de hoje
      expect(resultado.consumedBatches.map((c) => c.batchId)).toEqual(['L-VENCIDO']);
      expect(buscarLote(resultado.updatedBatches, 'L-VENCIDO').quantity).toBe(2);
      expect(buscarLote(resultado.updatedBatches, 'L-VALIDO').quantity).toBe(10);
    });
  });

  describe('Precisão e imutabilidade', () => {
    it('CT12 - arredonda decimais sem deixar saldo fantasma (0,1 + 0,2 = 0,3)', () => {
      // Dado: lotes de 0,1 kg e 0,2 kg
      const lotes = [
        criarLote({ id: 'L1', quantity: 0.1, expirationDate: '2026-12-01' }),
        criarLote({ id: 'L2', quantity: 0.2, expirationDate: '2026-12-10' }),
      ];

      // Quando: dou baixa de 0,3 kg
      const resultado = consumeStockPVPS(lotes, 0.3);

      // Então: os dois lotes zeram de verdade, sem resíduo de ponto flutuante
      expect(resultado.updatedBatches.map((l) => l.quantity)).toEqual([0, 0]);
      expect(resultado.updatedBatches.map((l) => l.status)).toEqual(['esgotado', 'esgotado']);
      expect(resultado.totalConsumed).toBe(0.3);
      expect(resultado.remainingShortage).toBe(0);
    });

    it('CT13 - não altera a lista de lotes recebida (função pura)', () => {
      // Dado: lotes fora de ordem e uma cópia profunda do estado inicial
      const lotes = [
        criarLote({ id: 'L1', quantity: 10, expirationDate: '2026-12-20' }),
        criarLote({ id: 'L2', quantity: 5, expirationDate: '2026-12-05' }),
      ];
      const copiaAntes = structuredClone(lotes);

      // Quando: dou baixa de 8
      consumeStockPVPS(lotes, 8);

      // Então: a lista original continua igual (mesma ordem e mesmas quantidades)
      expect(lotes).toEqual(copiaAntes);
    });
  });

  describe('Registro da baixa (dados usados no Kardex)', () => {
    it('CT40 - informa lote, marca, quantidade e custo de cada lote consumido', () => {
      // Dado: os lotes reais do Arroz Parboilizado Tipo 1 (dados de demonstração do sistema)
      const lotes = [
        criarLote({
          id: 'arroz-tio-joao',
          lotNumber: 'L-77150',
          brand: 'Tio João Premium',
          quantity: 500,
          unitCost: 5.9,
          expirationDate: '2027-03-20',
        }),
        criarLote({
          id: 'arroz-camil',
          lotNumber: 'L-77120',
          brand: 'Camil Alimentos',
          quantity: 750,
          unitCost: 5.4,
          expirationDate: '2027-02-15',
        }),
      ];

      // Quando: dou baixa de 800 kg (750 do Camil + 50 do Tio João)
      const resultado = consumeStockPVPS(lotes, 800);

      // Então: cada lote consumido traz os dados que o Kardex registra, na ordem do PVPS
      expect(resultado.consumedBatches).toEqual([
        { batchId: 'arroz-camil', lotNumber: 'L-77120', brand: 'Camil Alimentos', quantityConsumed: 750, unitCost: 5.4 },
        { batchId: 'arroz-tio-joao', lotNumber: 'L-77150', brand: 'Tio João Premium', quantityConsumed: 50, unitCost: 5.9 },
      ]);
      expect(buscarLote(resultado.updatedBatches, 'arroz-tio-joao').quantity).toBe(450);
    });
  });
});

import { describe, it, expect } from 'vitest';
import { calculateGastronormWeight, computePendingQuantity } from '../../../../../src/domain/stockRules';

describe('Requisição D-1, Compras e Modo Cubas GN', () => {
  describe('computePendingQuantity', () => {
    it('calcula o saldo de uma entrega parcial', () => {
      // 10 solicitados menos 4 entregues deixam 6 pendentes.
      expect(computePendingQuantity(10, 4)).toBe(6);
    });

    it('mantém toda a quantidade pendente quando nada foi entregue', () => {
      // Sem entrega, os 10 solicitados continuam pendentes.
      expect(computePendingQuantity(10, 0)).toBe(10);
    });

    it('zera a pendência quando a entrega é completa', () => {
      // A entrega dos 10 solicitados zera o saldo.
      expect(computePendingQuantity(10, 10)).toBe(0);
    });

    it('zera a pendência quando a entrega supera a solicitação', () => {
      // O excedente de 2 não gera saldo negativo.
      expect(computePendingQuantity(10, 12)).toBe(0);
    });

    it('arredonda a pendência para três casas decimais', () => {
      // A quarta casa na comparação distingue 1,246 do saldo bruto de 1,2456.
      expect(computePendingQuantity(2.3456, 1.1)).toBeCloseTo(1.246, 4);
    });

    it('trata a quantidade solicitada negativa ou NaN como zero', () => {
      // Uma solicitação negativa equivale a solicitar zero.
      expect(computePendingQuantity(-2, 0)).toBe(0);
      // Uma solicitação NaN equivale a solicitar zero.
      expect(computePendingQuantity(NaN, 0)).toBe(0);
    });

    it('trata a quantidade entregue negativa ou NaN como zero', () => {
      // Uma entrega negativa equivale a nenhuma entrega.
      expect(computePendingQuantity(10, -2)).toBe(10);
      // Uma entrega NaN mantém todo o pedido pendente.
      expect(computePendingQuantity(10, NaN)).toBe(10);
    });
  });

  describe('calculateGastronormWeight', () => {
    it('multiplica a quantidade de cubas pelo peso médio por cuba', () => {
      // Duas cubas de 3 kg somam 6 kg.
      expect(calculateGastronormWeight(2, 3)).toBe(6);
    });

    it('aceita contagem fracionária e peso médio decimal', () => {
      // Uma cuba e meia de 2,5 kg soma 3,75 kg.
      expect(calculateGastronormWeight(1.5, 2.5)).toBeCloseTo(3.75, 3);
    });

    it('arredonda o peso total para duas casas decimais', () => {
      // A terceira casa na comparação distingue 3,38 kg do produto bruto de 3,375 kg.
      expect(calculateGastronormWeight(1.5, 2.25)).toBeCloseTo(3.38, 3);
    });

    it('retorna zero quando a quantidade ou o peso médio é zero', () => {
      // Sem cubas, o peso total é zero mesmo com peso médio positivo.
      expect(calculateGastronormWeight(0, 3)).toBe(0);
      // Com peso médio zero, duas cubas somam zero.
      expect(calculateGastronormWeight(2, 0)).toBe(0);
    });

    it('trata a quantidade negativa ou NaN como zero', () => {
      // Uma contagem negativa equivale a zero cubas.
      expect(calculateGastronormWeight(-2, 3)).toBe(0);
      // Uma contagem NaN equivale a zero cubas.
      expect(calculateGastronormWeight(NaN, 3)).toBe(0);
    });

    it('trata o peso médio negativo ou NaN como zero', () => {
      // Um peso médio negativo é tratado como zero.
      expect(calculateGastronormWeight(2, -3)).toBe(0);
      // Um peso médio NaN é tratado como zero.
      expect(calculateGastronormWeight(2, NaN)).toBe(0);
    });
  });
});

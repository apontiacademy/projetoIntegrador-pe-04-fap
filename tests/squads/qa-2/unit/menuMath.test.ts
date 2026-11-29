
// Cobre: cardapio-indicadores.feature

import { describe, it, expect } from 'vitest';
import { calculateDayCost, getMarginColor, getCmvColor } from '../../../../src/utils/menuMath';
import type { DailyMenuPlan, TechnicalSheet } from '../../../../src/types';

function montarPlano(dados: Partial<DailyMenuPlan> = {}): DailyMenuPlan {
  return {
    id: '1',
    unitId: '1',
    dateStr: '2026-11-30',
    dayOfWeek: 'Segunda-feira',
    shift: 'Almoço',
    plannedPax: 10,
    pricePerPaxContracted: 12,
    principaisIds: [],
    guarnicoesIds: [],
    basesIds: [],
    saladasIds: [],
    molhosIds: [],
    sobremesasIds: [],
    bebidasIds: [],
    ...dados
  };
}

function montarReceita(id: string, custo: number): TechnicalSheet {
  return {
    id,
    title: 'Receita teste',
    category: 'principal',
    targetAudience: ['all'],
    dietaryTags: ['padrao'],
    yieldPortions: 10,
    portionSizeGrams: 200,
    preparationTimeMin: 30,
    preparationMethod: 'Preparo teste',
    cookingFactor: 1,
    ingredients: [],
    totalCost: custo * 10,
    costPerPortion: custo,
    suggestedSellingPrice: custo * 2,
    marginPercent: 50,
    allergensSummary: []
  };
}

describe('calculateDayCost', () => {
  it('CT101 - não conta a mesma receita duas vezes', () => {
    const plano = montarPlano({
      principaisIds: ['1'],
      dietasIds: ['1']
    });

    const receitas = [montarReceita('1', 5)];

    const resultado = calculateDayCost(plano, receitas);

    expect(resultado.costPerPax).toBe(5);
    expect(resultado.totalDayCost).toBe(50);
  });

  it('CT102 - soma os custos das receitas diferentes', () => {
    const plano = montarPlano({
      principaisIds: ['1'],
      guarnicoesIds: ['2']
    });

    const receitas = [
      montarReceita('1', 5),
      montarReceita('2', 3)
    ];

    const resultado = calculateDayCost(plano, receitas);

    expect(resultado.costPerPax).toBe(8);
    expect(resultado.totalDayCost).toBe(80);
  });

  it('CT103 - retorna custo zero quando o cardápio está vazio', () => {
    const plano = montarPlano();

    const resultado = calculateDayCost(plano, []);

    expect(resultado.costPerPax).toBe(0);
    expect(resultado.totalDayCost).toBe(0);
  });

  it('CT104 - ignora uma receita que não existe', () => {
    const plano = montarPlano({
      principaisIds: ['1', '2']
    });

    const receitas = [montarReceita('1', 5)];

    const resultado = calculateDayCost(plano, receitas);

    expect(resultado.costPerPax).toBe(5);
    expect(resultado.totalDayCost).toBe(50);
  });
});

describe('getMarginColor', () => {
  it.each([
    ['CT105', 55, 'amber'],
    ['CT106', 55.01, 'emerald'],
    ['CT107', 30, 'amber'],
    ['CT108', 29.99, 'rose']
  ] as const)(
    '%s - verifica a cor da margem',
    (_ct, margem, corEsperada) => {
      expect(getMarginColor(margem)).toBe(corEsperada);
    }
  );
});

describe('getCmvColor', () => {
  it.each([
    ['CT109', 32, 'emerald'],
    ['CT110', 32.01, 'amber'],
    ['CT111', 36, 'amber'],
    ['CT112', 36.01, 'rose']
  ] as const)(
    '%s - verifica a cor do CMV',
    (_ct, cmv, corEsperada) => {
      expect(getCmvColor(cmv)).toBe(corEsperada);
    }
  );
});

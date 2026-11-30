import { describe, it, expect } from 'vitest';
import { calculateDayCost } from '@/src/utils/menuMath';
import type { DailyMenuPlan } from '@/src/types';
import { makePlan, makeRecipe } from './_fixtures';

/**
 * calculateDayCost (src/utils/menuMath.ts) — SRS v5.0, RF-007.
 *
 * Fórmulas conferidas no código:
 *   costPerPax      = soma do costPerPortion das receitas ÚNICAS encontradas no dia
 *   totalDayCost    = costPerPax x plannedPax
 *   totalDayRevenue = pricePerPaxContracted x plannedPax
 *   marginPercent   = (receita - custo) / receita x 100   (0 quando a receita é 0)
 */

describe('calculateDayCost — soma de custos', () => {
  it('soma o custo por porção de receitas diferentes em categorias diferentes', () => {
    const recipes = [makeRecipe('rec-1', 3.5), makeRecipe('rec-2', 1.25), makeRecipe('rec-3', 0.75)];
    const plan = makePlan({
      principaisIds: ['rec-1'],
      basesIds: ['rec-2'],
      saladasIds: ['rec-3'],
    });

    const result = calculateDayCost(plan, recipes);

    expect(result.costPerPax).toBeCloseTo(5.5, 10);
    expect(result.totalDayCost).toBeCloseTo(550, 10); // 5,50 x 100 PAX
    expect(result.totalDayRevenue).toBeCloseTo(1000, 10); // 10,00 x 100 PAX
    expect(result.marginPercent).toBeCloseTo(45, 10); // (1000 - 550) / 1000
  });

  it('usa o costPerPortion da receita, e não o custo total', () => {
    const receita = { ...makeRecipe('rec-1', 2.5), totalCost: 100 };
    const plan = makePlan({ principaisIds: ['rec-1'] });

    expect(calculateDayCost(plan, [receita]).costPerPax).toBeCloseTo(2.5, 10);
  });

  it('considera as 8 categorias do plano (principais a dietas)', () => {
    const ids = ['p', 'g', 'b', 's', 'm', 'so', 'be', 'd'];
    const recipes = ids.map((id) => makeRecipe(id, 1));
    const plan = makePlan({
      principaisIds: ['p'],
      guarnicoesIds: ['g'],
      basesIds: ['b'],
      saladasIds: ['s'],
      molhosIds: ['m'],
      sobremesasIds: ['so'],
      bebidasIds: ['be'],
      dietasIds: ['d'],
    });

    expect(calculateDayCost(plan, recipes).costPerPax).toBeCloseTo(8, 10);
  });

  it('ignora IDs que não existem no banco de receitas', () => {
    const recipes = [makeRecipe('rec-1', 3.5)];
    const plan = makePlan({ principaisIds: ['rec-1', 'rec-inexistente'] });

    expect(calculateDayCost(plan, recipes).costPerPax).toBeCloseTo(3.5, 10);
  });
});

describe('calculateDayCost — deduplicação (RF-007)', () => {
  const recipes = [makeRecipe('rec-1', 3.5), makeRecipe('rec-2', 1.25)];

  it('conta uma única vez a receita repetida na mesma categoria', () => {
    const plan = makePlan({ principaisIds: ['rec-1', 'rec-1'] });

    expect(calculateDayCost(plan, recipes).costPerPax).toBeCloseTo(3.5, 10); // e não 7,00
  });

  it('conta uma única vez a receita presente em categorias diferentes (caso rec-12 em principais e dietas)', () => {
    const plan = makePlan({ principaisIds: ['rec-1'], dietasIds: ['rec-1'] });

    expect(calculateDayCost(plan, recipes).costPerPax).toBeCloseTo(3.5, 10);
  });

  it('conta uma única vez a receita presente em três ou mais categorias', () => {
    const plan = makePlan({
      principaisIds: ['rec-1'],
      guarnicoesIds: ['rec-1'],
      sobremesasIds: ['rec-1'],
      dietasIds: ['rec-1'],
    });

    expect(calculateDayCost(plan, recipes).costPerPax).toBeCloseTo(3.5, 10);
  });

  it('continua somando as receitas distintas quando há repetidas', () => {
    const plan = makePlan({
      principaisIds: ['rec-1', 'rec-1'],
      basesIds: ['rec-2'],
      dietasIds: ['rec-1'],
    });

    expect(calculateDayCost(plan, recipes).costPerPax).toBeCloseTo(4.75, 10); // 3,50 + 1,25
  });

  it('não depende da ordem dos IDs', () => {
    const a = makePlan({ principaisIds: ['rec-1'], basesIds: ['rec-2'] });
    const b = makePlan({ principaisIds: ['rec-2'], basesIds: ['rec-1'] });

    expect(calculateDayCost(a, recipes).costPerPax).toBeCloseTo(
      calculateDayCost(b, recipes).costPerPax,
      10
    );
  });
});

describe('calculateDayCost — totais e margem', () => {
  const recipes = [makeRecipe('rec-1', 5.5)];

  it('multiplica custo e receita pelo PAX planejado', () => {
    const plan = makePlan({ principaisIds: ['rec-1'], plannedPax: 320, pricePerPaxContracted: 18 });

    const result = calculateDayCost(plan, recipes);

    expect(result.totalDayCost).toBeCloseTo(1760, 10); // 5,50 x 320
    expect(result.totalDayRevenue).toBeCloseTo(5760, 10); // 18,00 x 320
    expect(result.marginPercent).toBeCloseTo(((5760 - 1760) / 5760) * 100, 10);
  });

  it('dobrar o PAX dobra os totais e mantém custo por PAX e margem', () => {
    const base = calculateDayCost(makePlan({ principaisIds: ['rec-1'], plannedPax: 100 }), recipes);
    const dobro = calculateDayCost(makePlan({ principaisIds: ['rec-1'], plannedPax: 200 }), recipes);

    expect(dobro.totalDayCost).toBeCloseTo(base.totalDayCost * 2, 10);
    expect(dobro.totalDayRevenue).toBeCloseTo(base.totalDayRevenue * 2, 10);
    expect(dobro.costPerPax).toBeCloseTo(base.costPerPax, 10);
    expect(dobro.marginPercent).toBeCloseTo(base.marginPercent, 10);
  });

  it('dá margem negativa quando o custo por PAX supera o preço contratado', () => {
    const caro = [makeRecipe('rec-caro', 12)];
    const plan = makePlan({ principaisIds: ['rec-caro'], pricePerPaxContracted: 10 });

    expect(calculateDayCost(plan, caro).marginPercent).toBeCloseTo(-20, 10); // (10 - 12) / 10
  });

  it('dá margem de 100% quando o dia não tem receitas', () => {
    const result = calculateDayCost(makePlan(), recipes);

    expect(result.costPerPax).toBe(0);
    expect(result.totalDayCost).toBe(0);
    expect(result.marginPercent).toBeCloseTo(100, 10);
  });

  it('evita divisão por zero: sem preço contratado a margem é 0', () => {
    const plan = makePlan({ principaisIds: ['rec-1'], pricePerPaxContracted: 0 });

    const result = calculateDayCost(plan, recipes);

    expect(result.totalDayRevenue).toBe(0);
    expect(result.totalDayCost).toBeCloseTo(550, 10);
    expect(result.marginPercent).toBe(0);
    expect(Number.isFinite(result.marginPercent)).toBe(true);
  });

  it('com PAX zero os totais são zero e a margem é 0, mas o custo por PAX permanece', () => {
    const plan = makePlan({ principaisIds: ['rec-1'], plannedPax: 0 });

    const result = calculateDayCost(plan, recipes);

    expect(result.costPerPax).toBeCloseTo(5.5, 10);
    expect(result.totalDayCost).toBe(0);
    expect(result.totalDayRevenue).toBe(0);
    expect(result.marginPercent).toBe(0);
  });
});

describe('calculateDayCost — robustez', () => {
  it('aceita planos antigos sem sobremesasIds, bebidasIds e dietasIds', () => {
    const { sobremesasIds, bebidasIds, dietasIds, ...semOpcionais } = makePlan({
      principaisIds: ['rec-1'],
    });
    const planoAntigo = semOpcionais as unknown as DailyMenuPlan;

    expect(calculateDayCost(planoAntigo, [makeRecipe('rec-1', 3.5)]).costPerPax).toBeCloseTo(3.5, 10);
  });

  it('não altera o plano nem a lista de receitas recebidos', () => {
    const recipes = [makeRecipe('rec-1', 3.5), makeRecipe('rec-2', 1.25)];
    const plan = makePlan({ principaisIds: ['rec-1', 'rec-1'], dietasIds: ['rec-2'] });
    const planAntes = JSON.stringify(plan);
    const recipesAntes = JSON.stringify(recipes);

    calculateDayCost(plan, recipes);

    expect(JSON.stringify(plan)).toBe(planAntes);
    expect(JSON.stringify(recipes)).toBe(recipesAntes);
  });
});

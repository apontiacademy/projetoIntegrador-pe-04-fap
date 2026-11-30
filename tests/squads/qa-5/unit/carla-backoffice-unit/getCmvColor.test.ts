import { describe, it, expect } from 'vitest';
import { calculateDayCost, getCmvColor, MARGIN_COLORS } from '@/src/utils/menuMath';
import { makePlan, makeRecipe } from './_fixtures';

/**
 * getCmvColor (src/utils/menuMath.ts) — SRS v5.0, RF-006.
 *
 *   CMV <= 32%        -> 'emerald' (Verde)
 *   32,1% a 36%       -> 'amber'   (Âmbar)
 *   CMV > 36%         -> 'rose'    (Vermelho)
 *
 * Lacuna do SRS: a faixa entre 32,0% e 32,1% (ex.: 32,05%) não está definida.
 * O código usa "<= 32" e "<= 36", então qualquer valor acima de 32 já é âmbar.
 */

type Cor = ReturnType<typeof getCmvColor>;

describe('getCmvColor — faixas e limites', () => {
  const casos: Array<[number, Cor]> = [
    [0, 'emerald'],
    [20, 'emerald'],
    [31.9, 'emerald'],
    [32, 'emerald'], // limite superior do verde (inclusivo)
    [32.1, 'amber'], // primeiro valor âmbar citado no SRS
    [34, 'amber'],
    [36, 'amber'], // limite superior do âmbar (inclusivo)
    [36.1, 'rose'], // primeiro valor vermelho
    [40, 'rose'],
    [100, 'rose'],
  ];

  it.each(casos)('CMV de %s%% deve ser %s', (cmv, cor) => {
    expect(getCmvColor(cmv)).toBe(cor);
  });

  it('classifica 32,05% (lacuna do SRS) como âmbar, pois só 32,0% ou menos é verde', () => {
    expect(getCmvColor(32.05)).toBe('amber');
    expect(getCmvColor(32.0001)).toBe('amber');
  });

  it('classifica 36,0001% como vermelho', () => {
    expect(getCmvColor(36.0001)).toBe('rose');
  });
});

describe('getCmvColor — consistência', () => {
  it('sempre devolve uma chave que existe em MARGIN_COLORS (paleta da interface)', () => {
    for (const cmv of [0, 15, 32, 32.1, 36, 36.1, 80]) {
      expect(Object.keys(MARGIN_COLORS)).toContain(getCmvColor(cmv));
    }
  });

  it('a severidade nunca diminui quando o CMV aumenta (0% a 100%, passo 0,1)', () => {
    const severidade: Record<Cor, number> = { emerald: 0, amber: 1, rose: 2 };
    let anterior = severidade[getCmvColor(0)];

    for (let i = 1; i <= 1000; i++) {
      const atual = severidade[getCmvColor(i / 10)];
      expect(atual).toBeGreaterThanOrEqual(anterior);
      anterior = atual;
    }
  });
});

describe('getCmvColor — integração com calculateDayCost', () => {
  // CMV (%) = custo total do dia / receita do dia x 100, como o Dashboard calcula.
  const cmvDoDia = (custoPorPax: number): number => {
    const plan = makePlan({ principaisIds: ['rec-1'], plannedPax: 100, pricePerPaxContracted: 10 });
    const { totalDayCost, totalDayRevenue } = calculateDayCost(plan, [makeRecipe('rec-1', custoPorPax)]);
    return (totalDayCost / totalDayRevenue) * 100;
  };

  it('custo de R$ 3,00 por PAX sobre R$ 10,00 contratados dá CMV de 30% (verde)', () => {
    expect(getCmvColor(cmvDoDia(3))).toBe('emerald');
  });

  it('custo de R$ 3,50 por PAX sobre R$ 10,00 contratados dá CMV de 35% (âmbar)', () => {
    expect(getCmvColor(cmvDoDia(3.5))).toBe('amber');
  });

  it('custo de R$ 4,00 por PAX sobre R$ 10,00 contratados dá CMV de 40% (vermelho)', () => {
    expect(getCmvColor(cmvDoDia(4))).toBe('rose');
  });
});

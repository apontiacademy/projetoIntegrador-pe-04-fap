import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 Andre - Login Admin Lab e Ficha Tecnica', () => {
  test('deve autenticar no ambiente Lab e acessar o modulo de Ficha Tecnica', async ({ page }) => {
    await loginAsAdminLab(page);

    await page.getByRole('button', { name: /fichas técnicas/i }).first().click();

    await expect(page.getByText('Fichas Técnicas & POP')).toBeVisible();
    await expect(page.getByRole('button', { name: /nova ficha técnica/i })).toBeVisible();
  });
});

test.describe('QA-2 Rodrigo - Beneficiamento de Proteinas e Balanca cubas GN', () => {
  test('deve acessar o modulo de Beneficiamento de Proteinas (Acougue) no Backoffice', async ({ page }) => {

    await loginAsAdminLab(page);

    const estoqueNav = page
      .getByRole('button', { name: /estoque.*pvps|estoque/i })
      .or(page.getByRole('link', { name: /estoque.*pvps|estoque/i }));
    await estoqueNav.first().click();

    const acougueTab = page.getByRole('button', { name: /a[cç]ougue.*prote[ií]nas|a[cç]ougue|prote[ií]nas/i });
    await acougueTab.first().click();

    await expect(
      page.getByText(/a[cç]ougue|prote[ií]nas|fator de corre[cç][aã]o|rendimento|peso bruto/i).first()
    ).toBeVisible();
  });

test('deve acessar o modulo de Balanca cubas (GN) e Grupo Alimentar', async ({ page }) => {

    await loginAsAdminLab(page);

    const balancaNav = page.getByRole('button', { name: /balan[cç]a|desperd[ií]cio|sobra|kds/i })
    await balancaNav.first().click();

    await expect(page.getByText(/balan[cç]a|desperd[ií]cio|sobra|kds/i).first()).toBeVisible();
});
});


test.describe('QA-2 Ranielle - Explosao de Compras, Importacao XML NF-e e Auditoria Kardex', () => {
  test('deve acessar o modulo de Compras e Explosao de Compras no Backoffice', async ({ page }) => {
    await loginAsAdminLab(page);

    const comprasNav = page
      .getByRole('button', { name: /card[aá]pio.*compras|compras|explos[aã]o/i })
      .or(page.getByRole('link', { name: /card[aá]pio.*compras|compras|explos[aã]o/i }));
    await comprasNav.first().click();

    await expect(
      page.getByText(/card[aá]pio|compras|explos[aã]o|planejamento/i).first()
    ).toBeVisible();
  });

  test('deve abrir o fluxo de Importacao XML NF-e no Backoffice', async ({ page }) => {
    await loginAsAdminLab(page);

    const estoqueNav = page
      .getByRole('button', { name: /estoque.*pvps|estoque/i })
      .or(page.getByRole('link', { name: /estoque.*pvps|estoque/i }));
    await estoqueNav.first().click();

    const importarBtn = page.getByRole('button', { name: /importar|xml|nf-e/i }).first();
    await importarBtn.click();

    await expect(
      page.getByText(/xml|nf-e|importa[cç][aã]o|lote/i).first()
    ).toBeVisible();
  });

  test('deve acessar a auditoria Kardex no Backoffice', async ({ page }) => {
    await loginAsAdminLab(page);

    const estoqueNav = page
      .getByRole('button', { name: /estoque.*pvps|estoque/i })
      .or(page.getByRole('link', { name: /estoque.*pvps|estoque/i }));
    await estoqueNav.first().click();

    const kardexTab = page.getByRole('button', { name: /kardex/i }).first();
    await kardexTab.click();

    await expect(
      page
        .getByText(/kardex|movimenta[cç][aã]o|nenhuma movimenta[cç][aã]o/i)
        .first()
    ).toBeVisible();
  });
});
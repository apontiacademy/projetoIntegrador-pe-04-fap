
import { test, expect } from 'playwright/test';
import { loginAsAdminLab } from '../helpers/auth';

test.describe('Testes de segurança e acessibilidade', () => {

    test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
            sessionStorage.clear();
        });
    });

    test('deve bloquear o acesso após cinco tentativas de PIN incorretas', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Cozinha PIN' }).click();

        for (let tentativa = 0; tentativa < 5; tentativa++) {
            for (const digito of '9999') {
                await page.getByRole('button', {
                    name: digito,
                    exact: true,
                }).click();
            }

            await expect(
                page.getByText(/PIN operacional não reconhecido/i)
            ).toBeVisible();
        }

        // A sexta tentativa deve apresentar o bloqueio.
        for (const digito of '9999') {
            await page.getByRole('button', {
                name: digito,
                exact: true,
            }).click();
        }

        await expect(
            page.getByText(/Muitas tentativas inválidas\. Aguarde 60s/i)
        ).toBeVisible();
    });

    test('não deve permitir que o Master Admin entre usando PIN', async ({ page }) => {
        await page.addInitScript(() => {
            localStorage.setItem(
                'gastrocore_hml_registered_users_list',
                JSON.stringify([
                    {
                        id: 'QA2-master-pin',
                        email: 'master-qa2@teste.com',
                        name: 'Master QA2',
                        role: 'admin',
                        unitId: 'all',
                        pin: '9999',
                        isMasterAdmin: true,
                    },
                ])
            );
        });

        await page.goto('/');
        await page.getByRole('button', { name: 'Cozinha PIN' }).click();

        for (const digito of '9999') {
            await page.getByRole('button', {
                name: digito,
                exact: true,
            }).click();
        }

        await expect(
            page.getByText(/PIN operacional não reconhecido/i)
        ).toBeVisible();
    });

    test('deve fechar o modal ao pressionar Escape', async ({ page }) => {
        await loginAsAdminLab(page);

        await page.getByRole('button', { name: /Estoque/ }).click();
        await page.getByRole('button', { name: /Requisições D-1/ }).click();

        await page.getByRole('button', {
            name: 'Gerar Separação D-1 do Cardápio',
        }).click();

        const modal = page.getByRole('dialog');
        await expect(modal).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(modal).toBeHidden();
    });

    test('deve fechar o drawer ao pressionar Escape', async ({ page }) => {
        await loginAsAdminLab(page, 'chef@gastrolab.com.br', 'LabChef#2026');

        await page.getByRole('button', { name: /ver pop/i }).first().click();

        const drawer = page.getByRole('dialog');
        await expect(drawer).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
    });

});

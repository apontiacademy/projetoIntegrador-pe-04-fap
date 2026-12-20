
import { test, expect } from 'playwright/test';
import {
    ADMIN_LAB_EMAIL,
    ADMIN_LAB_PASSWORD,
    loginAsAdminLab,
} from '../helpers/auth';

test.describe('QA-2 Camila - Requisições D-1', () => {
    test.skip(
        !ADMIN_LAB_PASSWORD,
        'Defina LAB_ADMIN_PASSWORD para autenticar no ambiente Lab'
    );

    test('deve criar, liberar e registrar devolução de uma requisição D-1', async ({ page }) => {
        await loginAsAdminLab(page, ADMIN_LAB_EMAIL, ADMIN_LAB_PASSWORD);

        await page.getByRole('button', { name: /Estoque/ }).click();
        await page.getByRole('button', { name: /Requisições D-1/ }).click();

        // Abre a geração da requisição
        await page.getByRole('button', {
            name: 'Gerar Separação D-1 do Cardápio',
        }).click();

        await page.locator('#select-cardápio-planejado')
            .selectOption('sim-plan-2026-06-19-unit-hospitalar-almoco');

        await expect(
            page.getByText(/Insumos Calculados.*\d+ itens/)
        ).toBeVisible();

        // Guarda a quantidade de requisições com essa observação
        const observacao = 'Explosão automática D-1 (Almoço • 320 PAX)';
        const requisicoesAntes = page.getByText(observacao, { exact: true });
        const quantidadeAntes = await requisicoesAntes.count();

        // Cria a requisição
        const criarButton = page.getByRole('button', {
            name: 'Criar Requisição D-1',
        });

        await expect(criarButton).toBeEnabled();
        await criarButton.click();

        // Aguarda a nova requisição aparecer
        const observacoes = page.getByText(observacao, { exact: true });

        await expect(observacoes).toHaveCount(quantidadeAntes + 1);

        // A nova requisição aparece no início da lista
        const novaObservacao = observacoes.first();

        // Localiza o cartão mais próximo que contém os botões da requisição
        const requisicao = novaObservacao.locator(
            'xpath=ancestor::div[.//button[contains(., "Registrar Devolução") or contains(., "Liberar / Separar D-1")]][1]'
        );

        await expect(requisicao).toBeVisible();

        // Se ainda estiver aguardando separação, realiza a liberação
        const liberar = requisicao.getByRole('button', {
            name: 'Liberar / Separar D-1',
        });

        await expect(liberar).toBeVisible();
        await liberar.click();

        // A requisição deve estar separada para permitir devolução
        const registrarDevolucao = requisicao.getByRole('button', {
            name: 'Registrar Devolução',
        });

        await expect(registrarDevolucao).toBeVisible();

        // Abre o modal de devolução
        await registrarDevolucao.click();

        const quantidadeDevolvida = page.locator('input[type="number"]').last();

        await expect(quantidadeDevolvida).toBeVisible();
        await quantidadeDevolvida.fill('2');

        // Confirma a devolução
        await page.getByRole('button', {
            name: 'Confirmar Devolução no Kardex',
        }).click();

        // Confere o resultado
        await expect(
            requisicao.getByText(/Parcial c\/ Devolução/i)
        ).toBeVisible();
    });
});

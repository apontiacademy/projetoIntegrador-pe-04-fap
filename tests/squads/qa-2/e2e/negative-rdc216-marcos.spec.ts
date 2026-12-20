import { test, expect } from 'playwright/test';
import { LAB_SUPABASE_URL, buildSupabaseHeaders, loginAsAdminLab } from '../helpers/auth';

test.describe('QA-2 Marcos - Testes Negativos RDC 216 (Câmara Fria e Hot Box)', () => {
  test('Câmara Fria a 8,0°C exibe Não Conforme e a 4,0°C exibe Conforme RDC 216', async ({
    page,
  }) => {
    await loginAsAdminLab(page, 'chef@gastrolab.com.br', 'LabChef#2026');

    const tempTab = page.getByRole('button', { name: /temperatura rdc/i }).first();
    await expect(tempTab).toBeVisible({ timeout: 15000 });
    await tempTab.click();

    const camaraFriaBtn = page
      .getByRole('button', { name: /câmara fria 01 \(proteínas\)/i })
      .first();
    await expect(camaraFriaBtn).toBeVisible({ timeout: 10000 });
    await camaraFriaBtn.click();

    const tempInput = page.getByLabel(/temperatura em graus celsius/i);
    await expect(tempInput).toBeVisible({ timeout: 10000 });

    // Cenário negativo: Câmara Fria a 8,0°C -> Não Conforme (Desvio Crítico)
    await tempInput.fill('8.0');
    await expect(page.getByText(/desvio crítico/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/acima do limite sanitário de 4 °c/i).first()).toBeVisible({
      timeout: 10000,
    });

    // Cenário positivo de controle: Câmara Fria a 4,0°C -> Conforme RDC 216
    await tempInput.fill('4.0');
    await expect(page.getByText(/conforme rdc 216/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/dentro da faixa segura de refrigeração/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test('Hot Box abaixo de 60°C exibe Não Conforme e grava registro nao_conforme', async ({
    page,
    request,
  }) => {
    await loginAsAdminLab(page, 'chef@gastrolab.com.br', 'LabChef#2026');

    const tempTab = page.getByRole('button', { name: /temperatura rdc/i }).first();
    await expect(tempTab).toBeVisible({ timeout: 15000 });
    await tempTab.click();

    const hotBoxBtn = page
      .getByRole('button', { name: /expedição hot box transportada/i })
      .first();
    await expect(hotBoxBtn).toBeVisible({ timeout: 10000 });
    await hotBoxBtn.click();

    const tempInput = page.getByLabel(/temperatura em graus celsius/i);
    await expect(tempInput).toBeVisible({ timeout: 10000 });

    // Cenário negativo: Hot Box abaixo de 60°C (55°C)
    await tempInput.fill('55');
    await expect(page.getByText(/desvio crítico/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/abaixo de 65 °c/i).first()).toBeVisible({ timeout: 10000 });

    const saveBtn = page.getByRole('button', { name: /gravar registro sanitário/i });
    await expect(saveBtn).toBeVisible({ timeout: 10000 });
    await expect(saveBtn).toBeEnabled({ timeout: 10000 });
    await saveBtn.click();

    await expect(
      page.getByText(/aferição salva: expedição hot box transportada em 55,0 °c \(desvio crítico\)/i)
    ).toBeVisible({ timeout: 10000 });

    // Confirma no Supabase que o último registro do Hot Box a 55°C foi persistido como não conforme
    const headers = buildSupabaseHeaders();
    const res = await request.get(
      `${LAB_SUPABASE_URL}/rest/v1/temperature_logs?select=id,equipment,temperature,is_compliant,recorded_at&equipment=eq.${encodeURIComponent(
        'Expedição Hot Box Transportada'
      )}&temperature=eq.55&order=recorded_at.desc&limit=1`,
      { headers }
    );
    expect(res.ok()).toBe(true);
    const rows = await res.json();
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].is_compliant).toBe(false);
  });
});

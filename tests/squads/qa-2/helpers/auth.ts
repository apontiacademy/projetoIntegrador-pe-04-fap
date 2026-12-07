import { Page, APIRequestContext } from 'playwright/test';

export const LAB_SUPABASE_URL =
  process.env.LAB_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  'https://jwieztnmxcylgpphpqeo.supabase.co';

export const LAB_SUPABASE_ANON_KEY =
  process.env.LAB_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  'REDACTED_SUPABASE_ANON_KEY';

export const ADMIN_LAB_EMAIL = process.env.LAB_ADMIN_EMAIL || 'admin@gastrolab.com.br';
export const ADMIN_LAB_PASSWORD = process.env.LAB_ADMIN_PASSWORD || 'LabAdmin#2026';

export function buildSupabaseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    apikey: LAB_SUPABASE_ANON_KEY,
    Authorization: `Bearer ${LAB_SUPABASE_ANON_KEY}`,
    Accept: 'application/json',
    ...extra,
  };
}

export async function loginAsAdminLab(
  page: Page,
  email: string = ADMIN_LAB_EMAIL,
  password: string = ADMIN_LAB_PASSWORD
): Promise<void> {
  await page.goto('/');

  const emailBox = page.getByRole('textbox', { name: /nome@empresa\.com\.br|e-mail/i });
  await emailBox.fill(email);

  const passwordBox = page.getByLabel(/senha de acesso/i).or(page.locator('input[type="password"]'));
  if (password) {
    await passwordBox.first().fill(password);
  }

  await page.getByRole('button', { name: /entrar no sistema/i }).click();
}

export async function fetchLabTable(
  request: APIRequestContext,
  tableName: string,
  prefer: string = 'count=exact'
) {
  const headers = buildSupabaseHeaders({ Prefer: prefer });
  const response = await request.get(`${LAB_SUPABASE_URL}/rest/v1/${tableName}?select=*&limit=5`, {
    headers,
  });
  return { response, headers };
}
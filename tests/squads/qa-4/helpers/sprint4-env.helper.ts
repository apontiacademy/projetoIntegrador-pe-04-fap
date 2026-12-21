export interface Qa4RuntimeConfig {
  webBaseUrl: string;
  labBaseUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  adminEmail: string;
  adminPassword: string;
  managerEmail: string;
  managerPassword: string;
  nutriEmail: string;
  nutriPassword: string;
  stockEmail: string;
  stockPassword: string;
  financeEmail: string;
  financePassword: string;
  chefPin: string;
  attendantPin: string;
  managerPin: string;
}

export function getQa4Config(): Qa4RuntimeConfig {
  const webBaseUrl =
    process.env.PLAYWRIGHT_BASE_URL ||
    process.env.LAB_BASE_URL ||
    'https://hml.gastrocore.cesic.com.br';
  const labBaseUrl =
    process.env.LAB_BASE_URL || 'https://lab.gastrocore.cesic.com.br';

  const rawSupabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseUrl = rawSupabaseUrl.endsWith('/rest/v1')
    ? rawSupabaseUrl.slice(0, -'/rest/v1'.length)
    : rawSupabaseUrl;

  return {
    webBaseUrl,
    labBaseUrl,
    supabaseUrl,
    supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || '').trim(),
    adminEmail: (process.env.QA_ADMIN_EMAIL || '').trim(),
    adminPassword: (process.env.QA_ADMIN_PASSWORD || '').trim(),
    managerEmail: (process.env.QA_MANAGER_EMAIL || '').trim(),
    managerPassword: (process.env.QA_MANAGER_PASSWORD || '').trim(),
    nutriEmail: (process.env.QA_NUTRI_EMAIL || '').trim(),
    nutriPassword: (process.env.QA_NUTRI_PASSWORD || '').trim(),
    stockEmail: (process.env.QA_STOCK_EMAIL || '').trim(),
    stockPassword: (process.env.QA_STOCK_PASSWORD || '').trim(),
    financeEmail: (process.env.QA_FINANCE_EMAIL || '').trim(),
    financePassword: (process.env.QA_FINANCE_PASSWORD || '').trim(),
    chefPin: (process.env.QA_PIN_CHEF || process.env.QA_CHEF_PIN || '').trim(),
    attendantPin: (process.env.QA_PIN_ATTENDANT || '').trim(),
    managerPin: (process.env.QA_PIN_MANAGER || '').trim(),
  };
}

export function buildPostgRestHeaders(
  anonKey: string,
  prefer?: string,
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    apikey: anonKey,
  };

  if (anonKey.split('.').length === 3) {
    headers.Authorization = `Bearer ${anonKey}`;
  }

  if (prefer) {
    headers.Prefer = prefer;
  }

  return headers;
}

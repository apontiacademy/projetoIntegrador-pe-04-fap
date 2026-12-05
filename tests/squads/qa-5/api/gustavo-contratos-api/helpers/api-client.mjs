
import { request } from 'playwright';

const baseURL = process.env.SUPABASE_HML_URL;
const apiKey = process.env.SUPABASE_HML_ANON_KEY;

if (!baseURL || !apiKey) {
  throw new Error('Configure SUPABASE_HML_URL e SUPABASE_HML_ANON_KEY.');
}

if (!baseURL.includes('jwieztnmxcylgpphpqeo.supabase.co')) {
  throw new Error('Os testes devem executar exclusivamente no Supabase HML.');
}

export async function createApiClient() {
  return request.newContext({
    baseURL: `${baseURL}/rest/v1/`,
    extraHTTPHeaders: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
}

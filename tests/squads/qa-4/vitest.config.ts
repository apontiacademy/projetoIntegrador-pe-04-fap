import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vitest/config';

const configDir = import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname);
const rootDir = path.resolve(configDir, '../../..');

for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(rootDir, envFile);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf-8');
    for (const line of content.split(/\\r?\\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex > 0) {
        const key = trimmed.slice(0, eqIndex).trim();
        const value = trimmed
          .slice(eqIndex + 1)
          .trim()
          .replace(/^['"]|['"]$/g, '');
        if (value && !process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  }
}

if (!process.env.VITE_SUPABASE_URL && process.env.SUPABASE_URL) {
  process.env.VITE_SUPABASE_URL = process.env.SUPABASE_URL;
}
if (!process.env.SUPABASE_URL && process.env.VITE_SUPABASE_URL) {
  process.env.SUPABASE_URL = process.env.VITE_SUPABASE_URL;
}
if (!process.env.VITE_SUPABASE_ANON_KEY && process.env.SUPABASE_ANON_KEY) {
  process.env.VITE_SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
}
if (!process.env.SUPABASE_ANON_KEY && process.env.VITE_SUPABASE_ANON_KEY) {
  process.env.SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
}

export default defineConfig({
  root: rootDir,
  resolve: {
    alias: {
      '@': rootDir,
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    pool: 'vmThreads',
    include: [
      'tests/squads/qa-4/unit/**/*.{test,spec}.ts',
      'tests/squads/qa-4/api/**/*.test.ts',
    ],
    reporters: ['verbose'],
  },
});
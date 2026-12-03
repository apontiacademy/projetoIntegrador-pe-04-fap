import path from 'node:path';
import { fileURLToPath } from 'node:url';

// O projeto é "type": "module", então não existe __dirname: o caminho vem de import.meta.url.

/** Pasta raiz do squad (tests/squads/qa-5/), onde fica o playwright.config.ts. */
export const PASTA_SQUAD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Sessão do Backoffice, gerada pelo projeto "setup-backoffice".
 * Contém dados de sessão, por isso a pasta .auth/ fica fora do Git.
 */
export const SESSAO_BACKOFFICE = path.join(PASTA_SQUAD, '.auth', 'backoffice.json');

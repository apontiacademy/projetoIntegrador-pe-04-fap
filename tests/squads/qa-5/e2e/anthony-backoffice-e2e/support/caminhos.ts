import path from 'node:path';
import { fileURLToPath } from 'node:url';

// O projeto é "type": "module", então não existe __dirname: o caminho vem de import.meta.url.

/** Pasta raiz do squad (tests/squads/qa-5/), onde fica o playwright.config.ts. */
const PASTA_SQUAD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// As sessões contêm dados de login, por isso a pasta .auth/ fica fora do Git.

/** Sessão do Backoffice com o perfil estoquista, gerada pelo projeto "setup-backoffice". */
export const SESSAO_BACKOFFICE = path.join(PASTA_SQUAD, '.auth', 'backoffice.json');

/** Sessão do Backoffice com o perfil nutricionista, gerada pelo projeto "setup-nutricionista". */
export const SESSAO_NUTRICIONISTA = path.join(PASTA_SQUAD, '.auth', 'nutricionista.json');

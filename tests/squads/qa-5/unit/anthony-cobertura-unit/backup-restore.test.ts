// @vitest-environment jsdom
/**
 * Testes unitários do backup e restauração do sistema (src/utils/systemBackup.ts):
 * generateFullDatabaseBackup, restoreDatabaseBackupFromFile e downloadDatabaseBackupFile.
 * Oráculo: o propósito declarado no próprio módulo (systemBackup.ts, linhas 5-7: "Exporte todos
 * os cadastros" e "Restaure o estado completo") e a forma como o app grava os dados
 * (src/App.tsx, loadStorage/saveStorage com getStorageKey).
 * Técnicas: partição de equivalência dos arquivos de entrada (JSON corrompido, sem "data",
 * só chaves desconhecidas, válido) e teste de ida e volta (backup -> restore -> backup).
 *
 * Convenção: it = regra confirmada | it.fails = divergência (ID em COBERTURA.md)
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  downloadDatabaseBackupFile,
  generateFullDatabaseBackup,
  restoreDatabaseBackupFromFile,
} from '../../../../../src/utils/systemBackup';
import { getStorageKey } from '../../../../../src/config/environment';

const UNIDADES = [{ id: 'IND-01', name: 'Fábrica Alpha' }];
const RECEITAS = [{ id: 'rec-1', title: 'Arroz' }];

const MSG_INVALIDO = 'Arquivo inválido. O formato do backup não é compatível com o GastroCore.';
const MSG_SEM_DADOS = 'Nenhum dado válido do GastroCore foi encontrado no arquivo.';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('generateFullDatabaseBackup - pacote de backup', () => {
  it('monta o pacote com versão, origem e data de exportação', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-20T15:30:00.000Z'));

    const pacote = generateFullDatabaseBackup();

    expect(pacote).toMatchObject({
      version: '0.2.0',
      source: 'GastroCore ERP • CESIC Tecnologias',
      exportedAt: '2026-12-20T15:30:00.000Z',
    });
  });

  it('sem dados salvos, o pacote vem com "data" vazio', () => {
    expect(generateFullDatabaseBackup().data).toEqual({});
  });

  it('chaves que não pertencem ao GastroCore ficam fora do pacote', () => {
    localStorage.setItem('outra_aplicacao', JSON.stringify({ x: 1 }));
    expect(generateFullDatabaseBackup().data).toEqual({});
  });

  it('um módulo com JSON corrompido é pulado com aviso, sem derrubar o backup', () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('gastrocore_units', '{corrompido');
    localStorage.setItem('gastrocore_recipes', JSON.stringify(RECEITAS));

    const pacote = generateFullDatabaseBackup();

    expect(pacote.data).toEqual({ recipes: RECEITAS });
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it.fails('[QA5-ANT-11] o backup inclui os dados que o app salvou (chave com prefixo do ambiente)', () => {
    // O app grava em getStorageKey('units') (ex.: gastrocore_hml_units); o backup lê gastrocore_units.
    localStorage.setItem(getStorageKey('units'), JSON.stringify(UNIDADES));

    expect(generateFullDatabaseBackup().data.units).toEqual(UNIDADES);
  });
});

describe('restoreDatabaseBackupFromFile - restauração', () => {
  it('arquivo com JSON corrompido é recusado com a mensagem de erro', () => {
    const resultado = restoreDatabaseBackupFromFile('{nao-e-json');

    expect(resultado.success).toBe(false);
    expect(resultado.keysRestored).toBe(0);
    expect(resultado.message).toMatch(/^Erro ao processar o arquivo de backup: /);
  });

  it.each(['null', '"texto"', '42', '{}', '{"version":"0.2.0"}'])(
    'arquivo sem o bloco "data" (%s) é recusado como inválido',
    (conteudo) => {
      expect(restoreDatabaseBackupFromFile(conteudo)).toEqual({ success: false, keysRestored: 0, message: MSG_INVALIDO });
    },
  );

  it('arquivo só com módulos desconhecidos é recusado e não grava nada', () => {
    const resultado = restoreDatabaseBackupFromFile(JSON.stringify({ data: { modulo_estranho: [1, 2] } }));

    expect(resultado).toEqual({ success: false, keysRestored: 0, message: MSG_SEM_DADOS });
    expect(localStorage.length).toBe(0);
  });

  it('restaura só os módulos conhecidos e informa quantos foram recuperados', () => {
    const arquivo = JSON.stringify({ data: { units: UNIDADES, recipes: RECEITAS, modulo_estranho: true } });

    const resultado = restoreDatabaseBackupFromFile(arquivo);

    expect(resultado).toEqual({
      success: true,
      keysRestored: 2,
      message: 'Backup restaurado com sucesso! 2 módulos de dados foram recuperados.',
    });
    expect(localStorage.getItem('gastrocore_modulo_estranho')).toBeNull();
  });

  it('ida e volta: o que foi restaurado aparece no backup seguinte', () => {
    restoreDatabaseBackupFromFile(JSON.stringify({ data: { units: UNIDADES, recipes: RECEITAS } }));

    expect(generateFullDatabaseBackup().data).toEqual({ units: UNIDADES, recipes: RECEITAS });
  });

  it.fails('[QA5-ANT-11] o restore grava onde o app lê (chave com prefixo do ambiente)', () => {
    restoreDatabaseBackupFromFile(JSON.stringify({ data: { units: UNIDADES } }));

    expect(JSON.parse(localStorage.getItem(getStorageKey('units')) ?? 'null')).toEqual(UNIDADES);
  });
});

describe('downloadDatabaseBackupFile - download do arquivo', () => {
  it('baixa um .json com o nome gastrocore_backup_<data>_<hora>.json e libera a URL temporária', () => {
    // O jsdom não implementa URL.createObjectURL: trocamos só durante o teste e devolvemos o original.
    const original = { criar: URL.createObjectURL, liberar: URL.revokeObjectURL };
    const criarUrl = vi.fn(() => 'blob:backup-teste');
    const liberarUrl = vi.fn();
    URL.createObjectURL = criarUrl;
    URL.revokeObjectURL = liberarUrl;
    const nomes: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      nomes.push(this.download);
    });

    try {
      downloadDatabaseBackupFile();
    } finally {
      URL.createObjectURL = original.criar;
      URL.revokeObjectURL = original.liberar;
    }

    expect(nomes).toHaveLength(1);
    expect(nomes[0]).toMatch(/^gastrocore_backup_\d{4}-\d{2}-\d{2}_\d{4}\.json$/);
    expect(criarUrl).toHaveBeenCalledWith(expect.any(Blob));
    expect(liberarUrl).toHaveBeenCalledWith('blob:backup-teste');
    expect(document.querySelectorAll('a')).toHaveLength(0);
  });
});

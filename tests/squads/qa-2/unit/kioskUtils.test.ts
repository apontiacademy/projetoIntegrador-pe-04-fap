// Cobre: kds-chao-fabrica.feature

import { describe, it, expect } from 'vitest';
import { isTemperatureCompliant } from '../../../../src/components/kiosk/kioskUtils';

describe('isTemperatureCompliant - equipamento cadastrado', () => {
  it.each([
    ['CT400', 'Balcão Térmico / Banho-Maria', 59.9, false],
    ['CT401', 'Balcão Térmico / Banho-Maria', 60, true],
    ['CT402', 'Expedição Hot Box Transportada', 64.9, false],
    ['CT403', 'Expedição Hot Box Transportada', 65, true],
  ] as const)('%s - QUENTE: %s a %s °C', (_ct, equipamento, temperatura, conformeEsperado) => {
    const resultado = isTemperatureCompliant(equipamento, temperatura);

    expect(resultado.equipmentType).toBe('quente');
    expect(resultado.compliant).toBe(conformeEsperado);
  });

  it.each([
    ['CT404', 'Câmara Fria 01 (Proteínas)', 4, true],
    ['CT405', 'Câmara Fria 01 (Proteínas)', 4.1, false],
    ['CT406', 'Câmara Fria 02 (Hortifrúti & Lácteos)', 5, true],
    ['CT407', 'Câmara Fria 02 (Hortifrúti & Lácteos)', 5.1, false],
  ] as const)('%s - FRIO: %s a %s °C', (_ct, equipamento, temperatura, conformeEsperado) => {
    const resultado = isTemperatureCompliant(equipamento, temperatura);

    expect(resultado.equipmentType).toBe('frio');
    expect(resultado.compliant).toBe(conformeEsperado);
  });
});

describe('isTemperatureCompliant - tipo passado explicitamente', () => {
  it('CT408 - equipamento desconhecido com tipo frio usa o limite de 5 °C', () => {
    expect(isTemperatureCompliant('Equipamento X', 5, 'frio').compliant).toBe(true);
    expect(isTemperatureCompliant('Equipamento X', 5.1, 'frio').compliant).toBe(false);
  });

  it('CT409 - tipo explícito tem prioridade sobre a palavra no nome', () => {
    const resultado = isTemperatureCompliant('Bancada da salada', 62, 'quente');

    expect(resultado.equipmentType).toBe('quente');
    expect(resultado.compliant).toBe(true);
  });
});

describe('isTemperatureCompliant - palavra no nome', () => {
  it.each([
    ['CT410', 'Freezer de carnes', 4, true],
    ['CT411', 'Freezer de carnes', 4.1, false],
    ['CT412', 'Câmara de verduras', 5, true],
    ['CT413', 'Geladeira da copa', 5.1, false],
  ] as const)('%s - reconhece "%s" como frio a %s °C', (_ct, equipamento, temperatura, conformeEsperado) => {
    const resultado = isTemperatureCompliant(equipamento, temperatura);

    expect(resultado.equipmentType).toBe('frio');
    expect(resultado.compliant).toBe(conformeEsperado);
  });

  it.each([
    ['CT414', 'Fogão industrial', 60, true],
    ['CT415', 'Hot plate', 64.9, false],
  ] as const)('%s - nome sem palavra de frio é tratado como quente (%s a %s °C)', (_ct, equipamento, temperatura, conformeEsperado) => {
    const resultado = isTemperatureCompliant(equipamento, temperatura);

    expect(resultado.equipmentType).toBe('quente');
    expect(resultado.compliant).toBe(conformeEsperado);
  });
});

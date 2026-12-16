import { describe, expect, it } from 'vitest';
import { isTemperatureCompliant } from '../../../../src/components/kiosk/kioskUtils';

describe('isTemperatureCompliant: cadeia quente', () => {
  // Valores de limite: logo abaixo, no limite e logo acima.
  it.each([
    { equipamento: 'Balcão Térmico / Banho-Maria', temperatura: 59.9, conforme: false },
    { equipamento: 'Balcão Térmico / Banho-Maria', temperatura: 60, conforme: true },
    { equipamento: 'Balcão Térmico / Banho-Maria', temperatura: 60.1, conforme: true },
    { equipamento: 'Caldeirão / Cocção Central', temperatura: 59.9, conforme: false },
    { equipamento: 'Caldeirão / Cocção Central', temperatura: 60, conforme: true },
    { equipamento: 'Caldeirão / Cocção Central', temperatura: 60.1, conforme: true },
    { equipamento: 'Expedição Hot Box Transportada', temperatura: 64.9, conforme: false },
    { equipamento: 'Expedição Hot Box Transportada', temperatura: 65, conforme: true },
    { equipamento: 'Expedição Hot Box Transportada', temperatura: 65.1, conforme: true },
  ])('T1 $equipamento a $temperatura °C: conforme = $conforme', (caso) => {
    const resultado = isTemperatureCompliant(caso.equipamento, caso.temperatura);
    expect(resultado.equipmentType).toBe('quente');
    expect(resultado.compliant).toBe(caso.conforme);
  });
});

describe('isTemperatureCompliant: cadeia fria', () => {
  it.each([
    { equipamento: 'Câmara Fria 01 (Proteínas)', temperatura: 3.9, conforme: true },
    { equipamento: 'Câmara Fria 01 (Proteínas)', temperatura: 4, conforme: true },
    { equipamento: 'Câmara Fria 01 (Proteínas)', temperatura: 4.1, conforme: false },
    { equipamento: 'Câmara Fria 02 (Hortifrúti & Lácteos)', temperatura: 4.9, conforme: true },
    { equipamento: 'Câmara Fria 02 (Hortifrúti & Lácteos)', temperatura: 5, conforme: true },
    { equipamento: 'Câmara Fria 02 (Hortifrúti & Lácteos)', temperatura: 5.1, conforme: false },
    { equipamento: 'Balcão Refrigerado Saladas', temperatura: 4.9, conforme: true },
    { equipamento: 'Balcão Refrigerado Saladas', temperatura: 5, conforme: true },
    { equipamento: 'Balcão Refrigerado Saladas', temperatura: 5.1, conforme: false },
  ])('T2 $equipamento a $temperatura °C: conforme = $conforme', (caso) => {
    const resultado = isTemperatureCompliant(caso.equipamento, caso.temperatura);
    expect(resultado.equipmentType).toBe('frio');
    expect(resultado.compliant).toBe(caso.conforme);
  });
});

describe('isTemperatureCompliant: equipamentos fora da lista', () => {
  it.each([
    { equipamento: 'Geladeira de apoio', tipo: 'frio', temperatura: 5, conforme: true },
    { equipamento: 'Geladeira de apoio', tipo: 'frio', temperatura: 5.1, conforme: false },
    { equipamento: 'Geladeira de carnes', tipo: 'frio', temperatura: 4, conforme: true },
    { equipamento: 'Geladeira de carnes', tipo: 'frio', temperatura: 4.1, conforme: false },
    { equipamento: 'Estufa de apoio', tipo: 'quente', temperatura: 59.9, conforme: false },
    { equipamento: 'Estufa de apoio', tipo: 'quente', temperatura: 60, conforme: true },
  ])('T3 identifica $equipamento como $tipo a $temperatura °C', (caso) => {
    const resultado = isTemperatureCompliant(caso.equipamento, caso.temperatura);
    expect(resultado.equipmentType).toBe(caso.tipo);
    expect(resultado.compliant).toBe(caso.conforme);
  });

  it('T4 respeita o tipo informado para um nome genérico', () => {
    const resultado = isTemperatureCompliant('Equipamento auxiliar', 3, 'frio');
    expect(resultado).toMatchObject({ equipmentType: 'frio', compliant: true });
  });
});

describe('isTemperatureCompliant: mensagem do resultado', () => {
  it('T5 orienta a ação quando a cadeia quente está abaixo do limite', () => {
    const resultado = isTemperatureCompliant('Balcão Térmico / Banho-Maria', 59.9);
    expect(resultado.detail).toContain('Reaquecer ou descartar');
  });

  it('T6 orienta a ação quando a cadeia fria está acima do limite', () => {
    const resultado = isTemperatureCompliant('Câmara Fria 01 (Proteínas)', 4.1);
    expect(resultado.detail).toContain('Acionar manutenção');
  });
});

import { describe, expect, it } from 'vitest';
import {
  estimateMealsLost,
  isTemperatureCompliant,
} from '../../../../../src/components/kiosk/kioskUtils';

describe('isTemperatureCompliant — cadeia quente (RDC 216)', () => {
  it('valida Balcão Térmico / Banho-Maria com limite >= 60 °C', () => {
    expect(isTemperatureCompliant('Balcão Térmico / Banho-Maria', 68).compliant).toBe(true);
    expect(isTemperatureCompliant('Balcão Térmico / Banho-Maria', 60).compliant).toBe(true);
    expect(isTemperatureCompliant('Balcão Térmico / Banho-Maria', 59.9).compliant).toBe(false);
    expect(isTemperatureCompliant('Balcão Térmico / Banho-Maria', 59.5).compliant).toBe(false);
  });

  it('valida Expedição Hot Box Transportada com limite >= 65 °C', () => {
    const ok = isTemperatureCompliant('Expedição Hot Box Transportada', 65);
    expect(ok.compliant).toBe(true);
    expect(ok.equipmentType).toBe('quente');

    const baixo = isTemperatureCompliant('Expedição Hot Box Transportada', 64.9);
    expect(baixo.compliant).toBe(false);
  });

  it('respeita explicitType quando o equipamento não está nos presets', () => {
    expect(isTemperatureCompliant('Estufa Customizada', 62, 'quente').compliant).toBe(true);
    expect(isTemperatureCompliant('Estufa Customizada', 58, 'quente').compliant).toBe(false);
  });
});

describe('isTemperatureCompliant — cadeia fria (RDC 216)', () => {
  it('valida Câmara Fria 01 (Proteínas) com limite <= 4 °C', () => {
    expect(isTemperatureCompliant('Câmara Fria 01 (Proteínas)', 3).compliant).toBe(true);
    expect(isTemperatureCompliant('Câmara Fria 01 (Proteínas)', 4).compliant).toBe(true);
    expect(isTemperatureCompliant('Câmara Fria 01 (Proteínas)', 4.1).compliant).toBe(false);
    expect(isTemperatureCompliant('Câmara Fria 01 (Proteínas)', 8).compliant).toBe(false);
  });

  it('valida Câmara Fria 02 (Hortifrúti & Lácteos) com limite <= 5 °C', () => {
    expect(isTemperatureCompliant('Câmara Fria 02 (Hortifrúti & Lácteos)', 4).compliant).toBe(true);
    expect(isTemperatureCompliant('Câmara Fria 02 (Hortifrúti & Lácteos)', 5).compliant).toBe(true);
    expect(isTemperatureCompliant('Câmara Fria 02 (Hortifrúti & Lácteos)', 5.1).compliant).toBe(false);
  });
});

describe('estimateMealsLost', () => {
  it('estima refeições perdidas e retorna 0 para peso <= 0', () => {
    expect(estimateMealsLost(6, 400)).toBe(15);
    expect(estimateMealsLost(0, 400)).toBe(0);
    expect(estimateMealsLost(-2, 400)).toBe(0);
  });
});
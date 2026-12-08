
 // @vitest-environment jsdom

import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { StockRequisitionsPanel } from '../../../../src/components/inventory/StockRequisitionsPanel';
import type { StockRequisition } from '../../../../src/types';

(globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT: boolean;
}).IS_REACT_ACT_ENVIRONMENT = true;

describe('Requisições de Estoque', () => {
  let container: HTMLDivElement;
  let root: Root;

  const requisition: StockRequisition = {
    id: 'req-teste',
    code: 'REQ-D1-TEST',
    kind: 'requisicao_d1',
    status: 'pendente',
    sourceUnitId: 'unit-teste',
    sourceUnitName: 'Unidade Teste',
    targetDateStr: '2026-12-08',
    requestedBy: 'QA-2',
    items: [
      {
        ingredientId: 'ing-teste',
        name: 'Arroz',
        unit: 'kg',
        category: 'Grãos',
        requestedQty: 10,
        deliveredQty: 0,
        returnedQty: 0,
        pendingQty: 10,
        unitCost: 5,
      },
    ],
    totalEstimatedCost: 50,
    createdAt: '2026-12-07',
  };

  const returnRequisition: StockRequisition = {
    ...requisition,
    id: 'req-devolucao-teste',
    code: 'REQ-D1-RETURN',
    status: 'separada',
    items: [
      {
        ...requisition.items[0],
        deliveredQty: 10,
        pendingQty: 0,
        returnedQty: 0,
      },
    ],
  };

  const onAdjustStock = vi.fn();
  const onUpdateRequisition = vi.fn();

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    onAdjustStock.mockClear();
    onUpdateRequisition.mockClear();

    act(() => {
      root.render(
        React.createElement(StockRequisitionsPanel, {
          requisitions: [requisition, returnRequisition],
          ingredients: [],
          recipes: [],
          menuPlans: [],
          units: [],
          activeUnitId: 'all',
          currentUserName: 'Camila',
          darkMode: false,
          canViewFinancials: false,
          canEditInventory: true,
          canDeleteRecords: false,
          canExportReports: false,
          onAddRequisition: vi.fn(),
          onUpdateRequisition,
          onAdjustStock,
        })
      );
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('CT306 - libera a requisição e registra a saída simulada do estoque', () => {
    const button = Array.from(container.querySelectorAll('button'))
      .find((item) => item.textContent?.includes('Liberar / Separar D-1'));

    expect(button).toBeDefined();

    act(() => {
      button?.click();
    });

    expect(onAdjustStock).toHaveBeenCalledWith(
      'ing-teste',
      -10,
      'Requisição D-1 REQ-D1-TEST'
    );

    expect(onUpdateRequisition).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'REQ-D1-TEST',
        status: 'separada',
        items: [
          expect.objectContaining({
            deliveredQty: 10,
            pendingQty: 0,
          }),
        ],
      })
    );
  });

  it('CT307 - registra a devolução e simula a entrada no estoque', () => {
    const requisitionCard = Array.from(container.querySelectorAll('div'))
      .find((item) =>
        item.textContent?.includes('REQ-D1-RETURN') &&
        item.querySelector('button')?.textContent?.includes('Registrar Devolução')
      );

    expect(requisitionCard).toBeDefined();

    const returnButton = Array.from(requisitionCard!.querySelectorAll('button'))
      .find((item) => item.textContent?.includes('Registrar Devolução'));

    act(() => {
      returnButton?.click();
    });

    const input = container.querySelector('input[type="number"]') as HTMLInputElement;
    expect(input).toBeDefined();

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value'
      )?.set;

      setter?.call(input, '2');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const confirmButton = Array.from(container.querySelectorAll('button'))
      .find((item) => item.textContent?.includes('Confirmar Devolução no Kardex'));

    expect(confirmButton).toBeDefined();

    act(() => {
      confirmButton?.click();
    });

    expect(onAdjustStock).toHaveBeenCalledWith(
      'ing-teste',
      2,
      'Devolução de Sobra do Dia (REQ-D1-RETURN)'
    );

    expect(onUpdateRequisition).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'REQ-D1-RETURN',
        status: 'parcial_devolvida',
        items: [
          expect.objectContaining({
            returnedQty: 2,
          }),
        ],
      })
    );
  });
});

export type KdsTicketStatus = 'a_iniciar' | 'preparando' | 'pronto';
export type ThermalChainKind = 'quente' | 'frio';
export type WasteCategoryKind = 'pre_preparo' | 'sobra_limpa' | 'resto_ingesto';

export interface CheckoutAndRegressionMass {
  unitIndustrial: {
    id: string;
    code: string;
    name: string;
    expectedPax: number;
    contractPricePerPax: number;
  };
  mobileViewport: {
    width: number;
    height: number;
  };
  safeAppUsersProjection: string;
  all15Tables: readonly string[];
  pinSecurity: {
    invalidSequence: string[];
    restrictedMasterLabels: string[];
    forbiddenFinancialRegex: RegExp;
  };
  rdc216Thermal: {
    coldCompliant4C: {
      id: string;
      equipment: string;
      equipmentType: ThermalChainKind;
      temperature: number;
      expectedCompliant: boolean;
      shift: string;
      timeStr: string;
    };
    coldNonCompliant8C: {
      id: string;
      equipment: string;
      equipmentType: ThermalChainKind;
      temperature: number;
      expectedCompliant: boolean;
      shift: string;
      timeStr: string;
    };
    hotBoxBoundary59_9C: {
      id: string;
      equipment: string;
      equipmentType: ThermalChainKind;
      temperature: number;
      expectedCompliant: boolean;
      shift: string;
      timeStr: string;
    };
  };
  wasteCubasGn: {
    id: string;
    unitId: string;
    unitName: string;
    period: string;
    operationType: string;
    category: WasteCategoryKind;
    itemOrRecipeName: string;
    weightKg: number;
    gastronormCount: number;
    weightPerGastronormKg: number;
    foodGroup: string;
    estimatedCostPerKg: number;
    totalLossBrl: number;
    reason: string;
    reportedBy: string;
  };
  kdsCheckoutTicket: {
    id: string;
    unitId: string;
    dateStr: string;
    shift: string;
    recipeId: string;
    statuses: readonly KdsTicketStatus[];
  };
  proteinButcheryRecord: {
    id: string;
    unitId: string;
    unitName: string;
    dateStr: string;
    monthRef: string;
    category: 'bovino';
    itemName: string;
    grossWeightKg: number;
    trimLossKg: number;
    rejectLossKg: number;
    netWeightKg: number;
    totalLossKg: number;
    lossPercent: number;
    actualCorrectionFactor: number;
    maxAllowedLossPercent: number;
    status: 'dentro_da_meta';
    operatorName: string;
  };
  requisitionD1Record: {
    id: string;
    code: string;
    kind: 'requisicao_d1';
    status: 'pendente';
    sourceUnitId: string;
    sourceUnitName: string;
    targetDateStr: string;
    requestedBy: string;
    totalEstimatedCost: number;
  };
  hotBoxDeliveryRecord: {
    id: string;
    unitId: string;
    clientName: string;
    vehiclePlate: string;
    driverName: string;
    departureTime: string;
    arrivalTimeEstimated: string;
    dispatchTempCelsius: number;
    arrivalTempCelsius: number;
    status: 'entregue';
    boxesCount: number;
    sealNumber: string;
    paxCount: number;
  };
  proposalQuoteRecord: {
    id: string;
    unitId: string;
    clientName: string;
    eventType: 'almoco_corporativo';
    eventDate: string;
    pax: number;
    targetMarginPercent: number;
    finalPricePerPax: number;
    totalProposalValue: number;
    status: 'rascunho';
  };
}

export const CHECKOUT_MASS: CheckoutAndRegressionMass = {
  unitIndustrial: {
    id: 'unit-industrial',
    code: 'IND-01',
    name: 'Unidade Industrial Metalmecânica (Fábrica Alpha)',
    expectedPax: 550,
    contractPricePerPax: 14.5,
  },
  mobileViewport: {
    width: 390,
    height: 844,
  },
  safeAppUsersProjection: 'id,email,full_name,role,unit_id,created_at,updated_at',
  all15Tables: [
    'kitchen_units',
    'ingredients',
    'technical_sheets',
    'daily_menu_plans',
    'waste_records',
    'hot_box_deliveries',
    'proposal_quotes',
    'tenant_configs',
    'app_users',
    'temperature_logs',
    'stock_movements',
    'kds_dish_status',
    'system_heartbeat',
    'protein_processing_logs',
    'stock_requisitions',
  ] as const,
  pinSecurity: {
    invalidSequence: ['0000', '1111', '2222', '3333', '4444'],
    restrictedMasterLabels: ['Master Admin', 'isMasterAdmin', 'Super Admin'],
    forbiddenFinancialRegex: /R\$\s*\d+|margem\s*bruta|cmv\s*%|faturamento/i,
  },
  rdc216Thermal: {
    coldCompliant4C: {
      id: 'qa4-s4-temp-frio-4c',
      equipment: 'Câmara Fria 02 (Hortifrúti & Lácteos)',
      equipmentType: 'frio',
      temperature: 4.0,
      expectedCompliant: true,
      shift: 'Almoço',
      timeStr: '09:30',
    },
    coldNonCompliant8C: {
      id: 'qa4-s4-temp-frio-8c',
      equipment: 'Câmara Fria 02 (Hortifrúti & Lácteos)',
      equipmentType: 'frio',
      temperature: 8.0,
      expectedCompliant: false,
      shift: 'Almoço',
      timeStr: '09:45',
    },
    hotBoxBoundary59_9C: {
      id: 'qa4-s4-temp-quente-59-9c',
      equipment: 'Hot Box Transporte Principal',
      equipmentType: 'quente',
      temperature: 59.9,
      expectedCompliant: false,
      shift: 'Almoço',
      timeStr: '11:45',
    },
  },
  wasteCubasGn: {
    id: 'qa4-s4-waste-cubas-01',
    unitId: 'unit-industrial',
    unitName: 'Fábrica Alpha',
    period: 'Almoço',
    operationType: 'in_loco',
    category: 'sobra_limpa',
    itemOrRecipeName: 'Arroz Branco GN 1/1 (Regressão QA-4)',
    weightKg: 9.0,
    gastronormCount: 3,
    weightPerGastronormKg: 3.0,
    foodGroup: 'Cereais e Grãos',
    estimatedCostPerKg: 14.5,
    totalLossBrl: 130.5,
    reason: 'Modo Cubas GN 3 x 3.0 kg — Regressão Sprint 4',
    reportedBy: 'Operador QA-4',
  },
  kdsCheckoutTicket: {
    id: 'unit-industrial_2026-12-14_almoco_qa4-s4-ticket',
    unitId: 'unit-industrial',
    dateStr: '2026-12-14',
    shift: 'Almoço',
    recipeId: 'rec-qa4-s4-01',
    statuses: ['a_iniciar', 'preparando', 'pronto'] as const,
  },
  proteinButcheryRecord: {
    id: 'qa4-s4-prot-01',
    unitId: 'unit-industrial',
    unitName: 'Fábrica Alpha',
    dateStr: '2026-12-14',
    monthRef: '2026-12',
    category: 'bovino',
    itemName: 'Alcatra Bovina QA-4',
    grossWeightKg: 40.0,
    trimLossKg: 3.5,
    rejectLossKg: 1.5,
    netWeightKg: 35.0,
    totalLossKg: 5.0,
    lossPercent: 12.5,
    actualCorrectionFactor: 1.14,
    maxAllowedLossPercent: 18,
    status: 'dentro_da_meta',
    operatorName: 'Açougueiro QA-4',
  },
  requisitionD1Record: {
    id: 'qa4-s4-req-d1-01',
    code: 'REQ-QA4-S4-01',
    kind: 'requisicao_d1',
    status: 'pendente',
    sourceUnitId: 'unit-industrial',
    sourceUnitName: 'Fábrica Alpha',
    targetDateStr: '2026-12-15',
    requestedBy: 'Estoquista QA-4',
    totalEstimatedCost: 450.0,
  },
  hotBoxDeliveryRecord: {
    id: 'qa4-s4-hotbox-01',
    unitId: 'unit-industrial',
    clientName: 'Cliente Corporativo QA-4',
    vehiclePlate: 'QA4-2026',
    driverName: 'Motorista QA-4',
    departureTime: '11:00',
    arrivalTimeEstimated: '11:35',
    dispatchTempCelsius: 68.5,
    arrivalTempCelsius: 63.0,
    status: 'entregue',
    boxesCount: 4,
    sealNumber: 'LACRE-QA4-001',
    paxCount: 120,
  },
  proposalQuoteRecord: {
    id: 'qa4-s4-quote-01',
    unitId: 'unit-industrial',
    clientName: 'Evento Corporativo QA-4',
    eventType: 'almoco_corporativo',
    eventDate: '2026-12-20',
    pax: 100,
    targetMarginPercent: 45,
    finalPricePerPax: 28.5,
    totalProposalValue: 2850.0,
    status: 'rascunho',
  },
};

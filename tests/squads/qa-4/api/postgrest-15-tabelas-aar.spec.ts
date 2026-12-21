import { test, expect } from '../fixtures/sprint4-auth.fixture';
import { buildPostgRestHeaders } from '../helpers/sprint4-env.helper';
import { CHECKOUT_MASS } from '../masses/sprint4-checkout.mass';

test.describe('Sprint 4 — API PostgREST: Cobertura das 15 Tabelas (OpenAPI 3.1) & Padrao AAR', () => {
  test('GET nas 15 tabelas do schema v0.4.0 retorna HTTP 200 e array JSON valido', async ({
    restContext,
    restBaseUrl,
  }) => {
    for (const table of CHECKOUT_MASS.all15Tables) {
      const selectClause =
        table === 'app_users' ? CHECKOUT_MASS.safeAppUsersProjection : '*';
      const res = await restContext.get(
        `${restBaseUrl}/${table}?select=${encodeURIComponent(selectClause)}&limit=5`,
      );
      expect(res.status(), `Tabela /${table} deve responder 200 OK`).toBe(200);
      const body = await res.json();
      expect(Array.isArray(body), `Resposta de /${table} deve ser um array JSON`).toBe(true);
    }
  });

  test('Contrato de seguranca /app_users — nunca expoe password_hash ou pin', async ({
    restContext,
    restBaseUrl,
  }) => {
    const res = await restContext.get(
      `${restBaseUrl}/app_users?select=${encodeURIComponent(CHECKOUT_MASS.safeAppUsersProjection)}`,
    );
    expect(res.status()).toBe(200);
    const users = (await res.json()) as Array<Record<string, unknown>>;
    expect(users.length).toBeGreaterThan(0);

    for (const user of users) {
      expect(user).not.toHaveProperty('password_hash');
      expect(user).not.toHaveProperty('pin');
      expect(user).toHaveProperty('role');
      expect(user).toHaveProperty('full_name');
    }
  });

  test('AAR em /temperature_logs — registra cadeia fria conforme (4.0 C) e desvio (8.0 C) com cleanup', async ({
    restContext,
    restBaseUrl,
    config,
  }) => {
    // ARRANGE
    const okCase = CHECKOUT_MASS.rdc216Thermal.coldCompliant4C;
    const koCase = CHECKOUT_MASS.rdc216Thermal.coldNonCompliant8C;

    const payloads = [
      {
        id: okCase.id,
        unit_id: CHECKOUT_MASS.unitIndustrial.id,
        equipment: okCase.equipment,
        equipment_type: okCase.equipmentType,
        temperature: okCase.temperature,
        is_compliant: okCase.expectedCompliant,
        time_str: okCase.timeStr,
        shift: okCase.shift,
      },
      {
        id: koCase.id,
        unit_id: CHECKOUT_MASS.unitIndustrial.id,
        equipment: koCase.equipment,
        equipment_type: koCase.equipmentType,
        temperature: koCase.temperature,
        is_compliant: koCase.expectedCompliant,
        time_str: koCase.timeStr,
        shift: koCase.shift,
      },
    ];

    try {
      // ACT
      const postRes = await restContext.post(`${restBaseUrl}/temperature_logs`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: payloads,
      });

      // ASSERT
      expect([200, 201]).toContain(postRes.status());
      const getRes = await restContext.get(
        `${restBaseUrl}/temperature_logs?select=id,temperature,is_compliant&id=in.(${encodeURIComponent(okCase.id)},${encodeURIComponent(koCase.id)})`,
      );
      expect(getRes.status()).toBe(200);
      const rows = (await getRes.json()) as Array<{
        id: string;
        temperature: number;
        is_compliant: boolean;
      }>;
      expect(rows).toHaveLength(2);
      expect(rows.find((r) => r.id === okCase.id)?.is_compliant).toBe(true);
      expect(rows.find((r) => r.id === koCase.id)?.is_compliant).toBe(false);
    } finally {
      // TEARDOWN
      await restContext.delete(
        `${restBaseUrl}/temperature_logs?id=in.(${encodeURIComponent(okCase.id)},${encodeURIComponent(koCase.id)})`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
    }
  });

  test('AAR em /waste_records & /kds_dish_status — Modo Cubas GN e fluxo KDS com cleanup', async ({
    restContext,
    restBaseUrl,
    config,
  }) => {
    // ARRANGE
    const waste = CHECKOUT_MASS.wasteCubasGn;
    const ticket = CHECKOUT_MASS.kdsCheckoutTicket;

    try {
      // ACT
      const wasteRes = await restContext.post(`${restBaseUrl}/waste_records`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: waste.id,
          unit_id: waste.unitId,
          timestamp: new Date().toISOString(),
          period: waste.period,
          operation_type: waste.operationType,
          unit_name: waste.unitName,
          category: waste.category,
          item_or_recipe_name: waste.itemOrRecipeName,
          weight_kg: waste.weightKg,
          gastronorm_count: waste.gastronormCount,
          weight_per_gastronorm_kg: waste.weightPerGastronormKg,
          food_group: waste.foodGroup,
          estimated_cost_per_kg: waste.estimatedCostPerKg,
          total_loss_brl: waste.totalLossBrl,
          reason: waste.reason,
          reported_by: waste.reportedBy,
        },
      });
      expect([200, 201]).toContain(wasteRes.status());

      for (const status of ticket.statuses) {
        const kdsRes = await restContext.post(`${restBaseUrl}/kds_dish_status`, {
          headers: buildPostgRestHeaders(
            config.supabaseAnonKey,
            'resolution=merge-duplicates,return=representation',
          ),
          data: {
            id: ticket.id,
            unit_id: ticket.unitId,
            date_str: ticket.dateStr,
            shift: ticket.shift,
            recipe_id: ticket.recipeId,
            status,
          },
        });
        expect([200, 201]).toContain(kdsRes.status());
      }

      // ASSERT
      const verifyKds = await restContext.get(
        `${restBaseUrl}/kds_dish_status?select=id,status&id=eq.${encodeURIComponent(ticket.id)}`,
      );
      expect(verifyKds.status()).toBe(200);
      const kdsRows = (await verifyKds.json()) as Array<{ id: string; status: string }>;
      expect(kdsRows[0]?.status).toBe('pronto');
    } finally {
      // TEARDOWN
      await restContext.delete(
        `${restBaseUrl}/waste_records?id=eq.${encodeURIComponent(waste.id)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
      await restContext.delete(
        `${restBaseUrl}/kds_dish_status?id=eq.${encodeURIComponent(ticket.id)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
    }
  });

  test('AAR em /protein_processing_logs, /stock_requisitions, /hot_box_deliveries e /proposal_quotes', async ({
    restContext,
    restBaseUrl,
    config,
  }) => {
    // ARRANGE
    const prot = CHECKOUT_MASS.proteinButcheryRecord;
    const reqD1 = CHECKOUT_MASS.requisitionD1Record;
    const hotBox = CHECKOUT_MASS.hotBoxDeliveryRecord;
    const quote = CHECKOUT_MASS.proposalQuoteRecord;

    try {
      // ACT
      const protRes = await restContext.post(`${restBaseUrl}/protein_processing_logs`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: prot.id,
          unit_id: prot.unitId,
          unit_name: prot.unitName,
          date_str: prot.dateStr,
          month_ref: prot.monthRef,
          category: prot.category,
          item_name: prot.itemName,
          gross_weight_kg: prot.grossWeightKg,
          trim_loss_kg: prot.trimLossKg,
          reject_loss_kg: prot.rejectLossKg,
          net_weight_kg: prot.netWeightKg,
          total_loss_kg: prot.totalLossKg,
          loss_percent: prot.lossPercent,
          actual_correction_factor: prot.actualCorrectionFactor,
          max_allowed_loss_percent: prot.maxAllowedLossPercent,
          status: prot.status,
          operator_name: prot.operatorName,
        },
      });
      expect([200, 201]).toContain(protRes.status());

      const reqRes = await restContext.post(`${restBaseUrl}/stock_requisitions`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: reqD1.id,
          code: reqD1.code,
          kind: reqD1.kind,
          status: reqD1.status,
          source_unit_id: reqD1.sourceUnitId,
          source_unit_name: reqD1.sourceUnitName,
          target_date_str: reqD1.targetDateStr,
          requested_by: reqD1.requestedBy,
          items: [],
          total_estimated_cost: reqD1.totalEstimatedCost,
        },
      });
      expect([200, 201]).toContain(reqRes.status());

      const hbRes = await restContext.post(`${restBaseUrl}/hot_box_deliveries`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: hotBox.id,
          unit_id: hotBox.unitId,
          client_name: hotBox.clientName,
          vehicle_plate: hotBox.vehiclePlate,
          driver_name: hotBox.driverName,
          departure_time: hotBox.departureTime,
          arrival_time_estimated: hotBox.arrivalTimeEstimated,
          dispatch_temp_celsius: hotBox.dispatchTempCelsius,
          arrival_temp_celsius: hotBox.arrivalTempCelsius,
          status: hotBox.status,
          boxes_count: hotBox.boxesCount,
          seal_number: hotBox.sealNumber,
          pax_count: hotBox.paxCount,
        },
      });
      expect([200, 201]).toContain(hbRes.status());

      const quoteRes = await restContext.post(`${restBaseUrl}/proposal_quotes`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: quote.id,
          unit_id: quote.unitId,
          client_name: quote.clientName,
          event_type: quote.eventType,
          event_date: quote.eventDate,
          pax: quote.pax,
          target_margin_percent: quote.targetMarginPercent,
          final_price_per_pax: quote.finalPricePerPax,
          total_proposal_value: quote.totalProposalValue,
          status: quote.status,
        },
      });
      expect([200, 201]).toContain(quoteRes.status());

      // ASSERT
      const checkReq = await restContext.get(
        `${restBaseUrl}/stock_requisitions?select=id,code&id=eq.${encodeURIComponent(reqD1.id)}`,
      );
      expect(checkReq.status()).toBe(200);
      const reqList = (await checkReq.json()) as Array<{ id: string; code: string }>;
      expect(reqList[0]?.code).toBe(reqD1.code);
    } finally {
      // TEARDOWN
      await restContext.delete(
        `${restBaseUrl}/protein_processing_logs?id=eq.${encodeURIComponent(prot.id)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
      await restContext.delete(
        `${restBaseUrl}/stock_requisitions?id=eq.${encodeURIComponent(reqD1.id)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
      await restContext.delete(
        `${restBaseUrl}/hot_box_deliveries?id=eq.${encodeURIComponent(hotBox.id)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
      await restContext.delete(
        `${restBaseUrl}/proposal_quotes?id=eq.${encodeURIComponent(quote.id)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
    }
  });

  test('Bloqueio negativo em /temperature_logs — equipment_type fora do CHECK constraint', async ({
    restContext,
    restBaseUrl,
    config,
  }) => {
    const invalidId = 'qa4-s4-invalid-check';
    try {
      const res = await restContext.post(`${restBaseUrl}/temperature_logs`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: invalidId,
          unit_id: CHECKOUT_MASS.unitIndustrial.id,
          equipment: 'Equipamento Invalido QA-4',
          equipment_type: 'tipo_fora_do_check',
          temperature: 4.0,
          is_compliant: true,
          time_str: '10:00',
          shift: 'Almoço',
        },
      });

      if (res.status() < 400) {
        test.fail(
          true,
          `BUG-API-001: Supabase HML retornou HTTP ${res.status()} para equipment_type fora de ('quente','frio'); esperado bloqueio 4xx conforme schema.sql v0.4.0.`,
        );
      }
      expect(res.status()).toBeGreaterThanOrEqual(400);
      expect(res.status()).toBeLessThan(500);
    } finally {
      await restContext.delete(
        `${restBaseUrl}/temperature_logs?id=eq.${encodeURIComponent(invalidId)}`,
        { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
      );
    }
  });
});

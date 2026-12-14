import { test, expect } from '../fixtures/auth.fixture';
import { buildPostgRestHeaders } from '../helpers/env.helper';

test.describe('Sprint 3 (QA-4 / Wkelison) â€” Mapeamento de Endpoints, Contratos CRUD e Negativos', () => {
  test.describe('1. Contratos de Leitura (GET 200) â€” Endpoints Core & Backoffice', () => {
    test('GET /kitchen_units â€” retorna HTTP 200 e estrutura valida de unidades', async ({
      restContext,
      restBaseUrl,
    }) => {
      const res = await restContext.get(
        `${restBaseUrl}/kitchen_units?select=id,name,code,type,contract_price_per_pax,status&limit=10`,
      );

      expect(res.status()).toBe(200);
      const data = (await res.json()) as Array<Record<string, unknown>>;
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        expect(data[0]).toHaveProperty('id');
        expect(data[0]).toHaveProperty('name');
        expect(data[0]).toHaveProperty('code');
        expect(data[0]).toHaveProperty('status');
      }
    });

    test('GET /ingredients â€” retorna HTTP 200 com campos de estoque e validade PVPS', async ({
      restContext,
      restBaseUrl,
    }) => {
      const res = await restContext.get(
        `${restBaseUrl}/ingredients?select=id,unit_id,name,category,unit,current_stock,min_stock,unit_cost,lot_number,expiration_date,status&limit=10`,
      );

      expect(res.status()).toBe(200);
      const data = (await res.json()) as Array<Record<string, unknown>>;
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        expect(data[0]).toHaveProperty('id');
        expect(data[0]).toHaveProperty('name');
        expect(typeof data[0].current_stock).toBe('number');
        expect(data[0]).toHaveProperty('expiration_date');
      }
    });

    test('GET /technical_sheets â€” retorna HTTP 200 com ficha tecnica e custos por porcao', async ({
      restContext,
      restBaseUrl,
    }) => {
      const res = await restContext.get(
        `${restBaseUrl}/technical_sheets?select=id,title,category,yield_portions,portion_size_grams,total_cost,cost_per_portion,margin_percent&limit=10`,
      );

      expect(res.status()).toBe(200);
      const data = (await res.json()) as Array<Record<string, unknown>>;
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        expect(data[0]).toHaveProperty('id');
        expect(data[0]).toHaveProperty('title');
        expect(typeof data[0].yield_portions).toBe('number');
        expect(typeof data[0].cost_per_portion).toBe('number');
      }
    });

    test('GET /daily_menu_plans â€” retorna HTTP 200 com planejamento de cardapios e listas de receitas', async ({
      restContext,
      restBaseUrl,
    }) => {
      const res = await restContext.get(
        `${restBaseUrl}/daily_menu_plans?select=id,unit_id,date_str,shift,planned_pax,price_per_pax_contracted,principais_ids,guarnicoes_ids,bases_ids&limit=10`,
      );

      expect(res.status()).toBe(200);
      const data = (await res.json()) as Array<Record<string, unknown>>;
      expect(Array.isArray(data)).toBe(true);

      if (data.length > 0) {
        expect(data[0]).toHaveProperty('id');
        expect(data[0]).toHaveProperty('date_str');
        expect(data[0]).toHaveProperty('shift');
        expect(typeof data[0].planned_pax).toBe('number');
      }
    });

    test('GET /proposal_quotes & /tenant_configs â€” retorna HTTP 200 nos endpoints comerciais e white-label', async ({
      restContext,
      restBaseUrl,
    }) => {
      const [proposalsRes, tenantRes] = await Promise.all([
        restContext.get(
          `${restBaseUrl}/proposal_quotes?select=id,client_name,event_type,pax,final_price_per_pax,total_proposal_value,status&limit=5`,
        ),
        restContext.get(
          `${restBaseUrl}/tenant_configs?select=id,company_name,trading_name,cnpj,active_plan,enabled_modules&limit=5`,
        ),
      ]);

      expect(proposalsRes.status()).toBe(200);
      expect(Array.isArray(await proposalsRes.json())).toBe(true);

      expect(tenantRes.status()).toBe(200);
      expect(Array.isArray(await tenantRes.json())).toBe(true);
    });

    test('GET /stock_requisitions â€” retorna HTTP 200 com requisicoes D-1 e transferencias', async ({
      restContext,
      restBaseUrl,
    }) => {
      const res = await restContext.get(
        `${restBaseUrl}/stock_requisitions?select=id,code,kind,status,source_unit_id,target_date_str,total_estimated_cost&limit=10`,
      );

      expect(res.status()).toBe(200);
      const data = (await res.json()) as Array<Record<string, unknown>>;
      expect(Array.isArray(data)).toBe(true);
    });
  });

  test.describe('2. Ciclo CRUD / AAR â€” Regras Sanitarias RDC 216 e Estoque PVPS', () => {
    test('AAR em /hot_box_deliveries â€” registra expedicao abaixo de 60 C (nao_conforme), atualiza chegada e limpa', async ({
      restContext,
      restBaseUrl,
      config,
    }) => {
      const hotBoxId = `qa4-wk-hb-${Date.now()}`;
      const payload = {
        id: hotBoxId,
        unit_id: 'unit-industrial',
        client_name: 'Cliente QA4 API Test',
        vehicle_plate: 'QAT-2026',
        driver_name: 'Motorista Teste API',
        departure_time: '11:00',
        arrival_time_estimated: '11:45',
        dispatch_temp_celsius: 56.5,
        arrival_temp_celsius: null,
        status: 'nao_conforme',
        boxes_count: 4,
        seal_number: 'LACRE-QA4-01',
        pax_count: 120,
      };

      try {
        // ACT 1: POST (criacao)
        const postRes = await restContext.post(`${restBaseUrl}/hot_box_deliveries`, {
          headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
          data: payload,
        });
        expect([200, 201]).toContain(postRes.status());

        // ACT 2: PATCH (atualizacao de temperatura de chegada)
        const patchRes = await restContext.patch(
          `${restBaseUrl}/hot_box_deliveries?id=eq.${encodeURIComponent(hotBoxId)}`,
          {
            headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
            data: { arrival_temp_celsius: 54.0, status: 'nao_conforme' },
          },
        );
        expect([200, 204]).toContain(patchRes.status());

        // ASSERT: GET confirma persistencia dos dados
        const getRes = await restContext.get(
          `${restBaseUrl}/hot_box_deliveries?select=id,dispatch_temp_celsius,arrival_temp_celsius,status,seal_number&id=eq.${encodeURIComponent(hotBoxId)}`,
        );
        expect(getRes.status()).toBe(200);
        const rows = (await getRes.json()) as Array<{
          id: string;
          dispatch_temp_celsius: number;
          arrival_temp_celsius: number;
          status: string;
        }>;
        expect(rows).toHaveLength(1);
        expect(rows[0].dispatch_temp_celsius).toBe(56.5);
        expect(rows[0].arrival_temp_celsius).toBe(54);
        expect(rows[0].status).toBe('nao_conforme');
      } finally {
        // TEARDOWN
        await restContext.delete(
          `${restBaseUrl}/hot_box_deliveries?id=eq.${encodeURIComponent(hotBoxId)}`,
          { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
        );
      }
    });

    test('AAR em /protein_processing_logs â€” registra quebra acima do limite (acima_do_limite) e limpa', async ({
      restContext,
      restBaseUrl,
      config,
    }) => {
      const logId = `qa4-wk-prot-${Date.now()}`;
      const payload = {
        id: logId,
        unit_id: 'unit-industrial',
        unit_name: 'Cozinha Industrial QA4',
        date_str: '2026-12-14',
        month_ref: '2026-12',
        category: 'bovino',
        item_name: 'Alcatra Bovina QA4 API',
        supplier: 'Frigorifico Teste',
        lot_number: 'LOTE-PROT-QA4',
        gross_weight_kg: 20,
        thawed_weight_kg: 19,
        trim_loss_kg: 3.5,
        reject_loss_kg: 2.2,
        net_weight_kg: 14.3,
        total_loss_kg: 5.7,
        loss_percent: 28.5,
        actual_correction_factor: 1.4,
        max_allowed_loss_percent: 20,
        status: 'acima_do_limite',
        operator_name: 'Acougueiro Teste API',
        notes: 'Teste automatizado API QA-4',
      };

      try {
        const postRes = await restContext.post(`${restBaseUrl}/protein_processing_logs`, {
          headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
          data: payload,
        });
        expect([200, 201]).toContain(postRes.status());

        const getRes = await restContext.get(
          `${restBaseUrl}/protein_processing_logs?select=id,status,loss_percent,max_allowed_loss_percent&id=eq.${encodeURIComponent(logId)}`,
        );
        expect(getRes.status()).toBe(200);
        const rows = (await getRes.json()) as Array<{
          id: string;
          status: string;
          loss_percent: number;
          max_allowed_loss_percent: number;
        }>;
        expect(rows).toHaveLength(1);
        expect(rows[0].status).toBe('acima_do_limite');
        expect(rows[0].loss_percent).toBe(28.5);
      } finally {
        await restContext.delete(
          `${restBaseUrl}/protein_processing_logs?id=eq.${encodeURIComponent(logId)}`,
          { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
        );
      }
    });

    test('AAR em /ingredients e /stock_movements â€” ordenacao PVPS por validade e baixa de saldo', async ({
      restContext,
      restBaseUrl,
      config,
    }) => {
      const ts = Date.now();
      const ingOlderId = `qa4-wk-ing-pvps1-${ts}`;
      const ingNewerId = `qa4-wk-ing-pvps2-${ts}`;
      const movId = `qa4-wk-mov-${ts}`;

      const baseIngredient = {
        unit_id: 'unit-industrial',
        item_type: 'alimento',
        category: 'Mercearia',
        unit: 'kg',
        current_stock: 50,
        min_stock: 10,
        unit_cost: 8.5,
        supplier: 'Fornecedor QA4',
        status: 'normal',
        allergens: [],
        batches: [],
      };

      try {
        // Cria dois insumos com validades distintas para testar ordenacao PVPS
        const createRes = await restContext.post(`${restBaseUrl}/ingredients`, {
          headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
          data: [
            {
              ...baseIngredient,
              id: ingNewerId,
              name: `Arroz QA4 Lote Novo ${ts}`,
              lot_number: 'LOTE-NOVO',
              expiration_date: '2027-06-30',
            },
            {
              ...baseIngredient,
              id: ingOlderId,
              name: `Arroz QA4 Lote Antigo ${ts}`,
              lot_number: 'LOTE-ANTIGO',
              expiration_date: '2026-12-20',
            },
          ],
        });
        expect([200, 201]).toContain(createRes.status());

        // Consulta ordenada por expiration_date ASC (PVPS: Primeiro que Vence, Primeiro que Sai)
        const pvpsRes = await restContext.get(
          `${restBaseUrl}/ingredients?select=id,lot_number,expiration_date,current_stock&id=in.(${encodeURIComponent(ingOlderId)},${encodeURIComponent(ingNewerId)})&order=expiration_date.asc`,
        );
        expect(pvpsRes.status()).toBe(200);
        const ordered = (await pvpsRes.json()) as Array<{
          id: string;
          lot_number: string;
          expiration_date: string;
        }>;
        expect(ordered).toHaveLength(2);
        expect(ordered[0].id).toBe(ingOlderId);
        expect(ordered[1].id).toBe(ingNewerId);

        // Registra baixa de 15 kg no lote que vence primeiro e atualiza saldo
        const movRes = await restContext.post(`${restBaseUrl}/stock_movements`, {
          headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
          data: {
            id: movId,
            ingredient_id: ingOlderId,
            ingredient_name: `Arroz QA4 Lote Antigo ${ts}`,
            lot_number: 'LOTE-ANTIGO',
            type: 'saida',
            quantity: 15,
            unit: 'kg',
            unit_cost: 8.5,
            total_cost: 127.5,
            previous_stock: 50,
            new_stock: 35,
            reason: 'Baixa PVPS automatizada QA-4',
            timestamp: new Date().toISOString(),
            user_name: 'Estoquista QA4',
          },
        });
        expect([200, 201]).toContain(movRes.status());

        const patchStock = await restContext.patch(
          `${restBaseUrl}/ingredients?id=eq.${encodeURIComponent(ingOlderId)}`,
          {
            headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
            data: { current_stock: 35 },
          },
        );
        expect([200, 204]).toContain(patchStock.status());
      } finally {
        await restContext.delete(
          `${restBaseUrl}/stock_movements?id=eq.${encodeURIComponent(movId)}`,
          { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
        );
        await restContext.delete(
          `${restBaseUrl}/ingredients?id=in.(${encodeURIComponent(ingOlderId)},${encodeURIComponent(ingNewerId)})`,
          { headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal') },
        );
      }
    });
  });

  test.describe('3. Testes Negativos & Seguranca (HTTP 400, 401, 404)', () => {
    test('GET /kitchen_units sem header apikey â€” retorna HTTP 401 Unauthorized', async ({
      playwright,
      restBaseUrl,
    }) => {
      const unauthContext = await playwright.request.newContext();
      try {
        const res = await unauthContext.get(`${restBaseUrl}/kitchen_units?select=id`);
        expect(res.status()).toBe(401);
      } finally {
        await unauthContext.dispose();
      }
    });

    test('GET /ingredients com token JWT adulterado â€” retorna HTTP 401 Unauthorized', async ({
      playwright,
      restBaseUrl,
    }) => {
      const invalidAuthContext = await playwright.request.newContext({
        extraHTTPHeaders: {
          Accept: 'application/json',
          apikey: 'chave_invalida_qa4_sprint3',
          Authorization: 'Bearer token.jwt.adulterado',
        },
      });
      try {
        const res = await invalidAuthContext.get(`${restBaseUrl}/ingredients?select=id`);
        expect(res.status()).toBe(401);
      } finally {
        await invalidAuthContext.dispose();
      }
    });

    test('GET /rota_inexistente_qa4 â€” retorna HTTP 404 Not Found', async ({
      restContext,
      restBaseUrl,
    }) => {
      const res = await restContext.get(`${restBaseUrl}/rota_inexistente_qa4`);
      expect(res.status()).toBe(404);
    });

    test('POST /ingredients com tipo invalido em campo numerico â€” retorna HTTP 400 Bad Request', async ({
      restContext,
      restBaseUrl,
      config,
    }) => {
      const res = await restContext.post(`${restBaseUrl}/ingredients`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {
          id: `qa4-wk-badtype-${Date.now()}`,
          name: 'Insumo Tipo Invalido',
          category: 'Mercearia',
          unit: 'kg',
          current_stock: 'texto_nao_numerico',
          min_stock: 5,
          unit_cost: 10,
          supplier: 'Teste',
          lot_number: 'L1',
          expiration_date: '2026-12-31',
        },
      });

      expect(res.status()).toBe(400);
      const body = (await res.json()) as { code?: string; message?: string };
      expect(body).toHaveProperty('message');
    });

    test('POST /daily_menu_plans com payload vazio (violacao NOT NULL) â€” retorna HTTP 400 Bad Request', async ({
      restContext,
      restBaseUrl,
      config,
    }) => {
      const res = await restContext.post(`${restBaseUrl}/daily_menu_plans`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=representation'),
        data: {},
      });

      expect(res.status()).toBe(400);
    });

    test('DELETE /kitchen_units sem filtro WHERE â€” bloqueado pelo PostgREST (400 ou 405)', async ({
      restContext,
      restBaseUrl,
      config,
    }) => {
      const res = await restContext.delete(`${restBaseUrl}/kitchen_units`, {
        headers: buildPostgRestHeaders(config.supabaseAnonKey, 'return=minimal'),
      });

      expect([400, 405]).toContain(res.status());
    });
  });
});

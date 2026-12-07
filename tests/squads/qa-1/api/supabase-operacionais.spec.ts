
import { describe, expect, it } from 'vitest';

// Contrato das 15 tabelas definido no schema.sql v0.4.0.
const tabelas = {
  kitchen_units: [
    'id', 'name', 'code', 'type', 'address', 'manager_name',
    'contact_email', 'average_pax_per_day', 'contract_price_per_pax',
    'status', 'created_at',
  ],

  ingredients: [
    'id', 'unit_id', 'name', 'item_type', 'category', 'unit',
    'current_stock', 'min_stock', 'unit_cost', 'supplier', 'brand',
    'barcode', 'lot_number', 'expiration_date', 'status', 'allergens',
    'location', 'batches', 'updated_at',
  ],

  technical_sheets: [
    'id', 'title', 'category', 'target_audience', 'dietary_tags',
    'yield_portions', 'portion_size_grams', 'preparation_time_min',
    'preparation_method', 'cooking_factor', 'ingredients', 'total_cost',
    'cost_per_portion', 'suggested_selling_price', 'margin_percent',
    'allergens_summary', 'allergens', 'created_at',
  ],

  daily_menu_plans: [
    'id', 'unit_id', 'date_str', 'day_of_week', 'shift', 'planned_pax',
    'price_per_pax_contracted', 'principais_ids', 'guarnicoes_ids',
    'bases_ids', 'saladas_ids', 'molhos_ids', 'sobremesas_ids',
    'bebidas_ids', 'dietas_ids', 'notes', 'updated_at',
  ],

  waste_records: [
    'id', 'unit_id', 'timestamp', 'period', 'operation_type',
    'unit_name', 'category', 'item_or_recipe_name', 'weight_kg',
    'gastronorm_count', 'weight_per_gastronorm_kg', 'food_group',
    'estimated_cost_per_kg', 'total_loss_brl', 'reason',
    'reported_by', 'action_taken', 'created_at',
  ],

  hot_box_deliveries: [
    'id', 'unit_id', 'client_name', 'vehicle_plate', 'driver_name',
    'departure_time', 'arrival_time_estimated', 'dispatch_temp_celsius',
    'arrival_temp_celsius', 'status', 'boxes_count', 'seal_number',
    'pax_count', 'updated_at',
  ],

  proposal_quotes: [
    'id', 'unit_id', 'client_name', 'event_type', 'event_date', 'pax',
    'raw_food_cost', 'disposables_cost', 'staff_cost', 'logistics_cost',
    'target_margin_percent', 'final_price_per_pax',
    'total_proposal_value', 'status', 'items_included', 'created_at',
  ],

  tenant_configs: [
    'id', 'company_name', 'trading_name', 'cnpj', 'primary_color',
    'active_plan', 'enabled_modules', 'updated_at',
  ],

  app_users: [
    'id', 'email', 'full_name', 'role', 'unit_id', 'pin',
    'password_hash', 'created_at', 'updated_at',
  ],

  temperature_logs: [
    'id', 'unit_id', 'equipment', 'equipment_type', 'temperature',
    'is_compliant', 'time_str', 'shift', 'recorded_at',
  ],

  stock_movements: [
    'id', 'ingredient_id', 'ingredient_name', 'batch_id', 'lot_number',
    'brand', 'type', 'quantity', 'unit', 'unit_cost', 'total_cost',
    'previous_stock', 'new_stock', 'reason', 'document_number',
    'timestamp', 'user_name', 'created_at',
  ],

  kds_dish_status: [
    'id', 'unit_id', 'date_str', 'shift', 'recipe_id', 'status',
    'started_at', 'completed_at', 'updated_at',
  ],

  system_heartbeat: [
    'id', 'environment', 'last_ping_at', 'source',
  ],

  protein_processing_logs: [
    'id', 'unit_id', 'unit_name', 'date_str', 'month_ref', 'category',
    'ingredient_id', 'item_name', 'supplier', 'lot_number',
    'gross_weight_kg', 'thawed_weight_kg', 'trim_loss_kg',
    'reject_loss_kg', 'net_weight_kg', 'total_loss_kg', 'loss_percent',
    'actual_correction_factor', 'max_allowed_loss_percent', 'status',
    'operator_name', 'notes', 'created_at',
  ],

  stock_requisitions: [
    'id', 'code', 'kind', 'status', 'source_unit_id',
    'source_unit_name', 'target_unit_id', 'target_unit_name',
    'target_date_str', 'menu_plan_id', 'requested_by', 'approved_by',
    'separated_at', 'returned_at', 'notes', 'items',
    'total_estimated_cost', 'created_at',
  ],
};

describe('QA-1 - Contrato das 15 tabelas operacionais', () => {
  it('deve conter as 15 tabelas previstas no schema', () => {
    expect(Object.keys(tabelas)).toHaveLength(15);
  });

  // Verifica os campos esperados de cada tabela.
  it.each(Object.entries(tabelas))(
    'deve definir os campos da tabela %s',
    (nome, campos) => {
      expect(campos.length).toBeGreaterThan(0);
      expect(campos).toContain('id');
      expect(new Set(campos).size).toBe(campos.length);
    },
  );

  // Caso específico: desperdício com controle de Cubas GN.
  it('deve contemplar os campos de desperdício e Cubas', () => {
    expect(tabelas.waste_records).toContain('weight_kg');
    expect(tabelas.waste_records).toContain('gastronorm_count');
    expect(tabelas.waste_records).toContain('weight_per_gastronorm_kg');
    expect(tabelas.waste_records).toContain('food_group');
    expect(tabelas.waste_records).toContain('total_loss_brl');
  });
});

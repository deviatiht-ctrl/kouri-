-- ======================================================================
-- KOURI + : Core Business Logic, 6-Type Zones, Auto Surge, Insurance,
-- Net-Only Driver Earnings, Points/Discipline, Total Withdrawals,
-- Client Wallet + Credit System, Bulk Packs, & Staff Roles (RBAC)
-- ======================================================================

-- 1. VEHICLE CATEGORIES: Only Moto active initially, Admin can toggle others
ALTER TABLE public.vehicle_categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on vehicle_categories" ON public.vehicle_categories;
CREATE POLICY "Allow all on vehicle_categories" ON public.vehicle_categories
  FOR ALL USING (true) WITH CHECK (true);

UPDATE public.vehicle_categories
SET is_active = true, name = 'Kouri Moto', description = 'Rapide, agile dans les embouteillages et économique', commission_rate = 0.200
WHERE id = 'moto';

UPDATE public.vehicle_categories
SET is_active = false, name = 'Kouri Voiture Classic', description = 'Sedan 4 places climatisée (Actuellement indisponible)', commission_rate = 0.200
WHERE id = 'standard';

UPDATE public.vehicle_categories
SET is_active = false, name = 'Kouri Confort VIP', description = 'SUV moderne avec chauffeur vérifié (Actuellement indisponible)', commission_rate = 0.200
WHERE id = 'comfort';

UPDATE public.vehicle_categories
SET is_active = false, name = 'Kouri Van', description = 'Minivan 7 places pour groupes et colis (Actuellement indisponible)', commission_rate = 0.200
WHERE id = 'van';

-- 2. ZONES: 6-Type Geographic Hierarchy + Intra-Zone & Per-Km Pricing
ALTER TABLE public.zones DROP CONSTRAINT IF EXISTS zones_type_check;

UPDATE public.zones SET type = 'quartier' WHERE type IN ('standard', 'quartier');
UPDATE public.zones SET type = 'aeroport' WHERE type IN ('airport', 'aeroport');
UPDATE public.zones SET type = 'ville' WHERE type IN ('special', 'ville');
UPDATE public.zones SET type = 'zone_restreinte' WHERE type IN ('restricted', 'zone_restreinte');

ALTER TABLE public.zones
  ADD CONSTRAINT zones_type_check
  CHECK (type IN ('quartier', 'aeroport', 'zone_restreinte', 'interquartier', 'ville', 'interville'));

ALTER TABLE public.zones
  ADD COLUMN IF NOT EXISTS intra_zone_price NUMERIC(10, 2) NOT NULL DEFAULT 150,
  ADD COLUMN IF NOT EXISTS per_km_rate NUMERIC(10, 2) NOT NULL DEFAULT 35,
  ADD COLUMN IF NOT EXISTS surcharge_htg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS description TEXT;

UPDATE public.zones
SET
  intra_zone_price = CASE
    WHEN type = 'aeroport' THEN 500
    WHEN type = 'zone_restreinte' THEN 350
    WHEN type = 'ville' THEN 200
    ELSE 150
  END,
  per_km_rate = CASE
    WHEN type = 'aeroport' THEN 65
    WHEN type = 'zone_restreinte' THEN 55
    WHEN type = 'interville' THEN 45
    WHEN type = 'ville' THEN 40
    ELSE 35
  END,
  surcharge_htg = CASE
    WHEN type = 'aeroport' THEN 250
    WHEN type = 'zone_restreinte' THEN 150
    ELSE 0
  END;

-- 3. ZONE TYPE PRICING RULES TABLE
CREATE TABLE IF NOT EXISTS public.kouriplus_zone_type_rules (
  zone_type TEXT PRIMARY KEY CHECK (zone_type IN ('quartier', 'interquartier', 'ville', 'interville', 'aeroport', 'zone_restreinte')),
  label_fr TEXT NOT NULL,
  base_fare NUMERIC(10, 2) NOT NULL DEFAULT 100,
  flat_intra_price NUMERIC(10, 2) NOT NULL DEFAULT 150,
  per_km_rate NUMERIC(10, 2) NOT NULL DEFAULT 35,
  per_min_rate NUMERIC(10, 2) NOT NULL DEFAULT 5,
  min_fare NUMERIC(10, 2) NOT NULL DEFAULT 150,
  surcharge_htg NUMERIC(10, 2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kouriplus_zone_type_rules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_zone_type_rules" ON public.kouriplus_zone_type_rules;
CREATE POLICY "Allow all on kouriplus_zone_type_rules" ON public.kouriplus_zone_type_rules
  FOR ALL USING (true) WITH CHECK (true);

INSERT INTO public.kouriplus_zone_type_rules (zone_type, label_fr, base_fare, flat_intra_price, per_km_rate, per_min_rate, min_fare, surcharge_htg, is_active)
VALUES
  ('quartier', 'Quartier (Trajet intra-quartier)', 100, 150, 30, 5, 150, 0, true),
  ('interquartier', 'Inter-Quartier (Sortie de quartier)', 150, 0, 40, 6, 200, 50, true),
  ('ville', 'Ville (Intra-urbain)', 125, 200, 38, 6, 175, 0, true),
  ('interville', 'Inter-Ville (Longue distance)', 250, 0, 50, 8, 450, 150, true),
  ('aeroport', 'Aéroport (Zone Spéciale)', 250, 500, 65, 10, 500, 250, true),
  ('zone_restreinte', 'Zone Restreinte (Sécurité renforcée)', 200, 350, 55, 8, 350, 150, true)
ON CONFLICT (zone_type) DO NOTHING;

-- 4. DYNAMIC SURGE / AFFLUENCE CONTROL TABLE (Rain, Night, High Demand, Manual)
CREATE TABLE IF NOT EXISTS public.kouriplus_surge_config (
  rule_key TEXT PRIMARY KEY,
  label_fr TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'auto' CHECK (mode IN ('auto', 'manual')),
  is_active BOOLEAN NOT NULL DEFAULT false,
  multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
  start_hour INT,
  end_hour INT,
  demand_threshold NUMERIC(4, 2) DEFAULT 1.50,
  description TEXT,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kouriplus_surge_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_surge_config" ON public.kouriplus_surge_config;
CREATE POLICY "Allow all on kouriplus_surge_config" ON public.kouriplus_surge_config
  FOR ALL USING (true) WITH CHECK (true);

INSERT INTO public.kouriplus_surge_config (rule_key, label_fr, mode, is_active, multiplier, start_hour, end_hour, demand_threshold, description)
VALUES
  ('rain', 'Pluie / Intempéries', 'manual', false, 1.20, NULL, NULL, NULL, 'Majoration automatique ou manuelle activée en cas de pluie.'),
  ('night', 'Tarif de Nuit', 'auto', true, 1.25, 20, 5, NULL, 'Majoration nocturne automatique entre 20h00 et 05h00.'),
  ('high_demand', 'Forte Demande / Affluence', 'auto', true, 1.30, NULL, NULL, 1.50, 'S''active quand les demandes dépassent la capacité des chauffeurs en ligne.'),
  ('manual_override', 'Majoration Manuelle Spéciale', 'manual', false, 1.00, NULL, NULL, NULL, 'Multiplicateur global forcé manuellement par le gestionnaire d''afflux.')
ON CONFLICT (rule_key) DO NOTHING;

-- 5. PLATFORM SETTINGS (Insurance 10%, Withdrawals, Credit, Driver Points)
CREATE TABLE IF NOT EXISTS public.kouriplus_platform_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kouriplus_platform_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_platform_settings" ON public.kouriplus_platform_settings;
CREATE POLICY "Allow all on kouriplus_platform_settings" ON public.kouriplus_platform_settings
  FOR ALL USING (true) WITH CHECK (true);

INSERT INTO public.kouriplus_platform_settings (setting_key, setting_value)
VALUES
  ('insurance', '{"enabled": true, "rate": 0.10, "description": "Couvre une partie des frais médicaux et dommages en cas d''accident durant la course."}'::jsonb),
  ('withdrawals', '{"cycle": "weekly", "pos_max_htg": 10000, "moncash_fee_rate": 0.02, "natcash_fee_rate": 0.02, "bureau_fee_rate": 0.0}'::jsonb),
  ('credit', '{"enabled": true, "auto_min_deposit_htg": 5000, "default_limit_htg": 1500}'::jsonb),
  ('points', '{"grace_bonus_min": 5, "on_time_pts": 10, "late_penalty_pts": 15, "star5_pts": 10, "star4_pts": 5, "star3_pts": 1, "low_star_penalty": 10}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;

-- 6. EXTEND RIDES FOR NET EARNINGS, INSURANCE, ZONES, SURGE, CREDIT & TIMER
ALTER TABLE public.rides DROP CONSTRAINT IF EXISTS rides_driver_id_fkey;
ALTER TABLE public.rides DROP CONSTRAINT IF EXISTS rides_rider_id_fkey;

ALTER TABLE public.rides
  ADD COLUMN IF NOT EXISTS driver_net_fare NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS commission_amount NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(5, 3),
  ADD COLUMN IF NOT EXISTS insurance_selected BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS insurance_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pickup_zone_name TEXT,
  ADD COLUMN IF NOT EXISTS pickup_zone_type TEXT,
  ADD COLUMN IF NOT EXISTS dest_zone_name TEXT,
  ADD COLUMN IF NOT EXISTS dest_zone_type TEXT,
  ADD COLUMN IF NOT EXISTS pricing_rule_applied TEXT,
  ADD COLUMN IF NOT EXISTS surge_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
  ADD COLUMN IF NOT EXISTS surge_reasons TEXT,
  ADD COLUMN IF NOT EXISTS paid_via_credit NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS driver_eta_deadline TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS driver_delay_reported BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS driver_delay_reason TEXT;

-- 7. EXTEND DRIVERS FOR POINTS, DISCIPLINE & WITHDRAWAL CYCLE
ALTER TABLE public.kouriplus_drivers
  ADD COLUMN IF NOT EXISTS points INT NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS discipline_score INT NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS on_time_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS late_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_payout_at TIMESTAMPTZ;

-- 8. DRIVER TOTAL WITHDRAWALS TABLE
CREATE TABLE IF NOT EXISTS public.kouriplus_withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES public.kouriplus_drivers(id) ON DELETE CASCADE,
  driver_name TEXT NOT NULL DEFAULT '',
  driver_phone TEXT NOT NULL DEFAULT '',
  gross_amount NUMERIC(10, 2) NOT NULL,
  transfer_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  net_payout NUMERIC(10, 2) NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('pos', 'moncash', 'natcash', 'bureau')),
  cycle_type TEXT NOT NULL DEFAULT 'weekly' CHECK (cycle_type IN ('weekly', 'monthly')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  notes TEXT,
  processed_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);

ALTER TABLE public.kouriplus_withdrawals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_withdrawals" ON public.kouriplus_withdrawals;
CREATE POLICY "Allow all on kouriplus_withdrawals" ON public.kouriplus_withdrawals
  FOR ALL USING (true) WITH CHECK (true);

-- 9. INSURANCE CLAIMS TABLE
CREATE TABLE IF NOT EXISTS public.kouriplus_insurance_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID,
  rider_name TEXT NOT NULL DEFAULT '',
  rider_phone TEXT NOT NULL DEFAULT '',
  driver_name TEXT NOT NULL DEFAULT '',
  policy_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  claim_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kouriplus_insurance_claims ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_insurance_claims" ON public.kouriplus_insurance_claims;
CREATE POLICY "Allow all on kouriplus_insurance_claims" ON public.kouriplus_insurance_claims
  FOR ALL USING (true) WITH CHECK (true);

-- 10. CLIENT CREDIT SYSTEM & EMPLOYEE STAFF ACCOUNTS
ALTER TABLE public.kouriplus_profiles
  ADD COLUMN IF NOT EXISTS credit_limit NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS credit_used NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_deposited NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trust_score INT NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS credit_eligible BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS staff_role TEXT;

CREATE TABLE IF NOT EXISTS public.kouriplus_credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  user_email TEXT,
  type TEXT NOT NULL CHECK (type IN ('advance', 'repayment', 'limit_update')),
  amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ride_id UUID,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kouriplus_credit_ledger ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_credit_ledger" ON public.kouriplus_credit_ledger;
CREATE POLICY "Allow all on kouriplus_credit_ledger" ON public.kouriplus_credit_ledger
  FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.kouriplus_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'comptable', 'manager', 'gestionnaire_afflux', 'controleur')),
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kouriplus_staff ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_staff" ON public.kouriplus_staff;
CREATE POLICY "Allow all on kouriplus_staff" ON public.kouriplus_staff
  FOR ALL USING (true) WITH CHECK (true);

-- 11. BULK PACKS SUPPORT IN SUBSCRIPTION PLANS
ALTER TABLE public.subscription_plans DROP CONSTRAINT IF EXISTS subscription_plans_plan_type_check;
ALTER TABLE public.subscription_plans
  ADD CONSTRAINT subscription_plans_plan_type_check
  CHECK (plan_type IN ('included_rides', 'unlimited_zone', 'discount_percent', 'fixed_route', 'bulk_pack'));

INSERT INTO public.subscription_plans (id, name, description, plan_type, duration_type, price, rides_count, priority_dispatch, is_active)
VALUES
  ('a4444444-4444-4444-4444-444444444444', 'Pack 10 Courses Moto (-15%)', 'Achat en gros de 10 courses Moto prépayées valables sur toute la ville à tarif préférentiel.', 'bulk_pack', 'custom', 1500.00, 10, true, true),
  ('a5555555-5555-5555-5555-555555555555', 'Pack Spécial 25 Courses (-22%)', 'Lot avantageux de 25 courses pour trajets réguliers ou professionnels avec priorité.', 'bulk_pack', 'custom', 3200.00, 25, true, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  plan_type = EXCLUDED.plan_type,
  duration_type = EXCLUDED.duration_type,
  price = EXCLUDED.price,
  rides_count = EXCLUDED.rides_count,
  is_active = true;

-- 12. UPDATE WALLET RPC FUNCTIONS TO SUPPORT CREDIT REPAYMENT, TRUST TRACKING & CREDIT DEBIT
CREATE OR REPLACE FUNCTION public.kouriplus_confirm_payment(p_secret text, p_reference text, p_transaction text)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'kouriplus_private', 'extensions'
AS $function$
declare
  pay public.kouriplus_payments%rowtype;
  prof public.kouriplus_profiles%rowtype;
  new_bal numeric;
  repaid numeric := 0;
  net_wallet_add numeric := 0;
  new_deposited numeric := 0;
  unlock_credit boolean := false;
begin
  perform kouriplus_private.check_secret(p_secret);
  update public.kouriplus_payments
     set status = 'completed',
         transaction_id = coalesce(nullif(p_transaction, ''), transaction_id),
         updated_at = now()
   where reference_id = p_reference and status <> 'completed'
  returning * into pay;

  if not found then
    select * into pay from public.kouriplus_payments where reference_id = p_reference;
    if pay.purpose = 'topup' and pay.user_id is not null then
      select wallet_balance into new_bal from public.kouriplus_profiles where id = pay.user_id;
    end if;
    return new_bal;
  end if;

  if pay.purpose = 'topup' and pay.user_id is not null and not pay.credited then
    select * into prof from public.kouriplus_profiles where id = pay.user_id;
    repaid := least(coalesce(prof.credit_used, 0), pay.amount);
    net_wallet_add := greatest(0, pay.amount - repaid);
    new_deposited := coalesce(prof.total_deposited, 0) + pay.amount;
    unlock_credit := coalesce(prof.credit_eligible, false) OR (new_deposited >= 5000);

    perform set_config('kouriplus.wallet_write', 'on', true);
    update public.kouriplus_profiles
       set wallet_balance = wallet_balance + net_wallet_add,
           credit_used = greatest(0, coalesce(credit_used, 0) - repaid),
           total_deposited = new_deposited,
           trust_score = least(100, coalesce(trust_score, 50) + 5),
           credit_eligible = unlock_credit,
           credit_limit = CASE
             WHEN unlock_credit AND coalesce(credit_limit, 0) = 0 THEN 1500
             ELSE coalesce(credit_limit, 0)
           END,
           updated_at = now()
     where id = pay.user_id
    returning wallet_balance into new_bal;

    if repaid > 0 then
      insert into public.kouriplus_credit_ledger (user_id, user_email, type, amount, note)
      values (pay.user_id, prof.email, 'repayment', repaid, 'Remboursement automatique sur recharge ' || p_reference);
    end if;

    update public.kouriplus_payments set credited = true where id = pay.id;
  end if;
  return new_bal;
end $function$;

CREATE OR REPLACE FUNCTION public.kouriplus_debit_wallet_with_credit(
  p_secret text,
  p_user_id uuid,
  p_amount numeric,
  p_allow_credit boolean default false,
  p_ride_id uuid default null
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'kouriplus_private', 'extensions'
AS $function$
declare
  prof public.kouriplus_profiles%rowtype;
  wallet_part numeric := 0;
  credit_part numeric := 0;
  avail_credit numeric := 0;
  new_bal numeric;
  new_credit_used numeric;
begin
  perform kouriplus_private.check_secret(p_secret);
  select * into prof from public.kouriplus_profiles where id = p_user_id for update;
  if not found then
    raise exception 'profile_not_found';
  end if;

  if coalesce(prof.wallet_balance, 0) >= p_amount then
    wallet_part := p_amount;
    credit_part := 0;
  elsif p_allow_credit and coalesce(prof.credit_eligible, false) then
    avail_credit := greatest(0, coalesce(prof.credit_limit, 0) - coalesce(prof.credit_used, 0));
    if (coalesce(prof.wallet_balance, 0) + avail_credit) < p_amount then
      raise exception 'insufficient_balance_and_credit';
    end if;
    wallet_part := greatest(0, coalesce(prof.wallet_balance, 0));
    credit_part := p_amount - wallet_part;
  else
    raise exception 'insufficient_balance';
  end if;

  perform set_config('kouriplus.wallet_write', 'on', true);
  update public.kouriplus_profiles
     set wallet_balance = wallet_balance - wallet_part,
         credit_used = coalesce(credit_used, 0) + credit_part,
         updated_at = now()
   where id = p_user_id
  returning wallet_balance, credit_used into new_bal, new_credit_used;

  if credit_part > 0 then
    insert into public.kouriplus_credit_ledger (user_id, user_email, type, amount, ride_id, note)
    values (p_user_id, prof.email, 'advance', credit_part, p_ride_id, 'Crédit course KOURI +');
  end if;

  return jsonb_build_object(
    'wallet_balance', new_bal,
    'paid_via_wallet', wallet_part,
    'paid_via_credit', credit_part,
    'credit_used', new_credit_used,
    'credit_limit', coalesce(prof.credit_limit, 0)
  );
end $function$;

-- Add online status flag to drivers for priority dispatch
ALTER TABLE IF EXISTS public.kouriplus_drivers
  ADD COLUMN IF NOT EXISTS is_online BOOLEAN DEFAULT false;

-- ======================================================================
-- KOURI + : EXPERLOG Meeting Audit Completion Migration (2026-12-06)
-- 1. Role: responsable_plaintes in kouriplus_staff
-- 2. Complaints, Calls, Assistance, Reports & Escalations (kouriplus_complaints)
-- 3. Rider review comment & crossed zones / subscription tracking on rides
-- 4. Numbered neighborhood zones + per-zone high demand & crossed-zone fee
-- 5. Driver acceptance rate & offer metrics (kouriplus_drivers)
-- 6. Subscription start/expiration timestamps (kouriplus_subscriptions)
-- 7. Accountant payment proof fields (kouriplus_withdrawals)
-- ======================================================================

-- 1. STAFF ROLE CHECK CONSTRAINT: Add 'responsable_plaintes'
DO $$
DECLARE
  c_rec RECORD;
BEGIN
  IF to_regclass('public.kouriplus_staff') IS NOT NULL THEN
    FOR c_rec IN
      SELECT conname
      FROM pg_constraint
      WHERE conrelid = 'public.kouriplus_staff'::regclass
        AND contype = 'c'
        AND pg_get_constraintdef(oid) ILIKE '%role%'
    LOOP
      EXECUTE format('ALTER TABLE public.kouriplus_staff DROP CONSTRAINT IF EXISTS %I', c_rec.conname);
    END LOOP;

    ALTER TABLE public.kouriplus_staff
      ADD CONSTRAINT kouriplus_staff_role_check
      CHECK (role IN ('admin', 'comptable', 'manager', 'gestionnaire_afflux', 'controleur', 'responsable_plaintes'));
  END IF;
END $$;

-- 2. COMPLAINTS, CALLS, ASSISTANCE, REPORTS & ESCALATIONS TABLE
CREATE TABLE IF NOT EXISTS public.kouriplus_complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_code TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'plainte' CHECK (type IN ('plainte', 'appel', 'assistance', 'incident_service', 'sos')),
  channel TEXT DEFAULT 'telephone',
  priority TEXT NOT NULL DEFAULT 'moyenne' CHECK (priority IN ('basse', 'moyenne', 'haute', 'urgente')),
  status TEXT NOT NULL DEFAULT 'ouvert' CHECK (status IN ('ouvert', 'en_suivi', 'transmis', 'resolu')),
  subject TEXT NOT NULL,
  description TEXT,
  report_notes TEXT,
  rider_name TEXT,
  rider_contact TEXT,
  driver_name TEXT,
  ride_id TEXT,
  assigned_to_role TEXT DEFAULT 'responsable_plaintes',
  transfer_note TEXT,
  transferred_by TEXT,
  transferred_at TIMESTAMPTZ,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kouriplus_complaints_status_role
  ON public.kouriplus_complaints (status, assigned_to_role, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_kouriplus_complaints_type_created
  ON public.kouriplus_complaints (type, created_at DESC);

ALTER TABLE public.kouriplus_complaints ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all on kouriplus_complaints" ON public.kouriplus_complaints;
CREATE POLICY "Allow all on kouriplus_complaints" ON public.kouriplus_complaints
  FOR ALL USING (true) WITH CHECK (true);

-- 3. RIDES: Rating comment, subscription link, crossed zones tracking
ALTER TABLE IF EXISTS public.rides
  ADD COLUMN IF NOT EXISTS rating_comment TEXT,
  ADD COLUMN IF NOT EXISTS subscription_id UUID,
  ADD COLUMN IF NOT EXISTS zones_crossed_count INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS zones_crossed_labels TEXT;

-- 4. NUMBERED ZONES, PER-ZONE HIGH DEMAND & CROSSED-ZONE FEE
ALTER TABLE IF EXISTS public.zones
  ADD COLUMN IF NOT EXISTS zone_number INTEGER,
  ADD COLUMN IF NOT EXISTS high_demand BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS demand_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00;

WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at NULLS LAST, name, id) AS rn
  FROM public.zones
  WHERE zone_number IS NULL
)
UPDATE public.zones z
SET zone_number = n.rn
FROM numbered n
WHERE z.id = n.id;

CREATE INDEX IF NOT EXISTS idx_zones_zone_number ON public.zones (zone_number);

ALTER TABLE IF EXISTS public.kouriplus_zone_type_rules
  ADD COLUMN IF NOT EXISTS per_crossed_zone_htg NUMERIC(10, 2) NOT NULL DEFAULT 50;

-- 5. DRIVER ACCEPTANCE RATE METRICS
ALTER TABLE IF EXISTS public.kouriplus_drivers
  ADD COLUMN IF NOT EXISTS rides_offered_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rides_accepted_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rides_declined_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS acceptance_rate INTEGER NOT NULL DEFAULT 100;

-- 6. SUBSCRIPTION START & EXPIRATION DATES
ALTER TABLE IF EXISTS public.kouriplus_subscriptions
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ DEFAULT now(),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

UPDATE public.kouriplus_subscriptions
SET
  started_at = COALESCE(started_at, created_at, now()),
  expires_at = COALESCE(expires_at, COALESCE(created_at, now()) + INTERVAL '30 days')
WHERE started_at IS NULL OR expires_at IS NULL;

-- 7. ACCOUNTANT PAYMENT PROOF COLUMNS
ALTER TABLE IF EXISTS public.kouriplus_withdrawals
  ADD COLUMN IF NOT EXISTS payment_reference TEXT,
  ADD COLUMN IF NOT EXISTS proof_url TEXT;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

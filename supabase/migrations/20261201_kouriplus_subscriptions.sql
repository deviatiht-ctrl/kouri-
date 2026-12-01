-- KOURI + : Rider Subscriptions & Dedicated Driver Assignments (kouriplus_subscriptions)
-- Allows riders to subscribe cleanly with email/profile without strict auth.users FK blockers

CREATE TABLE IF NOT EXISTS public.kouriplus_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rider_id UUID,
  rider_email TEXT NOT NULL,
  rider_name TEXT NOT NULL DEFAULT '',
  rider_phone TEXT NOT NULL DEFAULT '',
  plan_id UUID REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
  plan_name TEXT NOT NULL,
  plan_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  duration_type TEXT NOT NULL DEFAULT 'monthly',
  rides_total INT NOT NULL DEFAULT 20,
  rides_used INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending_payment', 'expired', 'cancelled')),
  payment_method TEXT DEFAULT 'wallet',
  payment_reference TEXT,
  driver_id UUID REFERENCES public.kouriplus_drivers(id) ON DELETE SET NULL,
  driver_name TEXT,
  driver_phone TEXT,
  driver_vehicle TEXT,
  driver_plate TEXT,
  schedule_slot TEXT DEFAULT '07:30 - 18:00 (Lun - Ven)',
  auto_renew BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kouriplus_subscriptions_email ON public.kouriplus_subscriptions(rider_email);
CREATE INDEX IF NOT EXISTS idx_kouriplus_subscriptions_status ON public.kouriplus_subscriptions(status);

ALTER TABLE public.kouriplus_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all on kouriplus_subscriptions" ON public.kouriplus_subscriptions;
CREATE POLICY "Allow all on kouriplus_subscriptions" ON public.kouriplus_subscriptions
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on subscription_plans" ON public.subscription_plans;
CREATE POLICY "Allow all on subscription_plans" ON public.subscription_plans
  FOR ALL USING (true) WITH CHECK (true);

-- Update seeded subscription_plans to clean UTF-8 French
UPDATE public.subscription_plans
SET
  name = 'Pack École & Famille (Hebdomadaire)',
  description = '10 courses par semaine avec chauffeur vérifié. Idéal pour les trajets scolaires en toute sécurité.',
  price = 4500.00,
  duration_type = 'weekly',
  rides_count = 10,
  is_active = true
WHERE id = 'f3333333-3333-3333-3333-333333333333';

UPDATE public.subscription_plans
SET
  name = 'Pass Trajet Travail (Mensuel)',
  description = '20 courses par mois domicile-travail. Chauffeur dédié assigné et tarif garanti sans majoration.',
  price = 12500.00,
  duration_type = 'monthly',
  rides_count = 20,
  is_active = true
WHERE id = 'f1111111-1111-1111-1111-111111111111';

UPDATE public.subscription_plans
SET
  name = 'Kouri Business VIP Illimité',
  description = 'Courses illimitées sur Pétion-Ville, Delmas et Tabarre. Dispatch prioritaire avec chauffeur Confort dédié.',
  price = 35000.00,
  duration_type = 'monthly',
  rides_count = 999,
  is_active = true
WHERE id = 'f2222222-2222-2222-2222-222222222222';

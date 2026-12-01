-- KOURI + : Allow Admin Panel to manage Zones and Fixed Zone Pricing Matrix
-- Matches permissive admin-managed pattern used in kouriplus_drivers & kouriplus_subscriptions

ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin manage zones" ON public.zones;
DROP POLICY IF EXISTS "Public read zones" ON public.zones;
DROP POLICY IF EXISTS "Allow all on zones" ON public.zones;
CREATE POLICY "Allow all on zones" ON public.zones
  FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.zone_prices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin manage zone prices" ON public.zone_prices;
DROP POLICY IF EXISTS "Public read zone prices" ON public.zone_prices;
DROP POLICY IF EXISTS "Allow all on zone_prices" ON public.zone_prices;
CREATE POLICY "Allow all on zone_prices" ON public.zone_prices
  FOR ALL USING (true) WITH CHECK (true);

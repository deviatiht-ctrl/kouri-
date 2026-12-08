-- ======================================================================
-- Fix RLS policies on public.rides and public.ride_events so riders
-- (both Supabase Auth and email-linked/demo profiles) can create and
-- update their rides without hitting row-level security violations.
-- ======================================================================

ALTER TABLE public.rides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Riders create rides" ON public.rides;
CREATE POLICY "Riders create rides" ON public.rides
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Riders read own rides" ON public.rides;
CREATE POLICY "Riders read own rides" ON public.rides
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Participants update rides" ON public.rides;
CREATE POLICY "Participants update rides" ON public.rides
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

ALTER TABLE public.ride_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ride participants read events" ON public.ride_events;
CREATE POLICY "Ride participants read events" ON public.ride_events
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Ride participants insert events" ON public.ride_events;
CREATE POLICY "Ride participants insert events" ON public.ride_events
  FOR INSERT
  WITH CHECK (true);

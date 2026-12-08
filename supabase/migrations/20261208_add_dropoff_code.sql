-- Add 6-digit arrival/dropoff verification code to public.rides
ALTER TABLE IF EXISTS public.rides
  ADD COLUMN IF NOT EXISTS dropoff_code TEXT;

-- Add delay reporting columns on public.rides and create public.ride_messages for in-app chat
ALTER TABLE IF EXISTS public.rides
  ADD COLUMN IF NOT EXISTS driver_delay_reported BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS driver_delay_reason TEXT;

CREATE TABLE IF NOT EXISTS public.ride_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.rides(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL,
  sender_name TEXT,
  message TEXT NOT NULL,
  msg_type TEXT NOT NULL DEFAULT 'text',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ride_messages_ride_id ON public.ride_messages (ride_id, created_at);

ALTER TABLE public.ride_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all on ride_messages" ON public.ride_messages;
CREATE POLICY "Allow all on ride_messages" ON public.ride_messages
  FOR ALL USING (true) WITH CHECK (true);

-- Fix rides.subscription_id foreign key to reference public.kouriplus_subscriptions(id)
-- instead of legacy public.subscriptions(id)

ALTER TABLE public.rides
  DROP CONSTRAINT IF EXISTS rides_subscription_id_fkey;

ALTER TABLE public.rides
  ADD CONSTRAINT rides_subscription_id_fkey
  FOREIGN KEY (subscription_id) REFERENCES public.kouriplus_subscriptions(id) ON DELETE SET NULL;

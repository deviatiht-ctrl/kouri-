-- KOURI + : Full Driver Dossier, Document Photos, NIF/CIN & Verification Gate
-- Extends kouriplus_profiles and kouriplus_drivers for complete onboarding & admin review

ALTER TABLE public.kouriplus_profiles
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS nif_cin TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT;

ALTER TABLE public.kouriplus_drivers
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS nif_cin TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_year INT,
  ADD COLUMN IF NOT EXISTS license_number TEXT,
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS doc_id_photo TEXT,
  ADD COLUMN IF NOT EXISTS doc_license_photo TEXT,
  ADD COLUMN IF NOT EXISTS doc_vehicle_photo TEXT,
  ADD COLUMN IF NOT EXISTS doc_plate_photo TEXT,
  ADD COLUMN IF NOT EXISTS doc_registration_photo TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Backfill existing approved/online drivers so they stay active
UPDATE public.kouriplus_drivers
SET verification_status = 'approved'
WHERE status IN ('online', 'offline') AND verification_status = 'pending';

-- Ensure default test driver Mackenzy Pierre links cleanly to chofe@kouri.ht
UPDATE public.kouriplus_drivers
SET email = 'chofe@kouri.ht'
WHERE full_name = 'Mackenzy Pierre' AND (email IS NULL OR email = '');

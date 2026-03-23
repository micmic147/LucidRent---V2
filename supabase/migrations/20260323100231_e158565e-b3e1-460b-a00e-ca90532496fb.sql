ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS preferred_cities text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS preferred_neighborhoods text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS personal_notes text;
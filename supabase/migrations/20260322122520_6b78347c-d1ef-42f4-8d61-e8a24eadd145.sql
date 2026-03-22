
-- official_cities table
CREATE TABLE public.official_cities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_code integer UNIQUE NOT NULL,
  city_name_he text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.official_cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read cities" ON public.official_cities FOR SELECT TO authenticated USING (true);
CREATE INDEX idx_official_cities_name ON public.official_cities (city_name_he);

-- official_streets table
CREATE TABLE public.official_streets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_code integer NOT NULL,
  street_code integer NOT NULL,
  street_name_he text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(city_code, street_code)
);
ALTER TABLE public.official_streets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read streets" ON public.official_streets FOR SELECT TO authenticated USING (true);
CREATE INDEX idx_official_streets_city ON public.official_streets (city_code);
CREATE INDEX idx_official_streets_name ON public.official_streets (street_name_he);

-- Add structured address columns to properties
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS city_code integer,
  ADD COLUMN IF NOT EXISTS street_code integer,
  ADD COLUMN IF NOT EXISTS street text,
  ADD COLUMN IF NOT EXISTS house_number text;

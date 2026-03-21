ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS has_balcony boolean,
  ADD COLUMN IF NOT EXISTS balcony_area_unknown boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS elevator_count integer,
  ADD COLUMN IF NOT EXISTS shabbat_elevator_count integer,
  ADD COLUMN IF NOT EXISTS ac_types text[],
  ADD COLUMN IF NOT EXISTS ac_other_text text;
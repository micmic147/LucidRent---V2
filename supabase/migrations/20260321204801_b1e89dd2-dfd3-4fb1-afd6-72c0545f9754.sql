ALTER TABLE public.properties
  ADD COLUMN latitude numeric,
  ADD COLUMN longitude numeric,
  ADD COLUMN geocoding_status text DEFAULT 'pending',
  ADD COLUMN formatted_address text,
  ADD COLUMN place_id text,
  ADD COLUMN geocoded_at timestamptz,
  ADD COLUMN geocoding_error_message text,
  ADD COLUMN map_visibility boolean DEFAULT true,
  ADD COLUMN location_confidence text;
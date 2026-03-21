ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_status_check;
ALTER TABLE public.properties ALTER COLUMN status SET DEFAULT 'חדש';
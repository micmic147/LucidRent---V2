ALTER TABLE public.property_field_definitions
  ADD COLUMN IF NOT EXISTS show_in_add_form boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_in_detail boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_in_comparison boolean NOT NULL DEFAULT false;

UPDATE public.property_field_definitions SET
  show_in_add_form = is_visible,
  show_in_detail = is_visible,
  show_in_comparison = is_comparable;
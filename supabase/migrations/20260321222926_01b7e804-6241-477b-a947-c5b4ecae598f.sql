
-- =============================================
-- CUSTOM PROPERTY FIELDS
-- =============================================

-- Field definitions table
CREATE TABLE public.property_field_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  label_he text NOT NULL,
  key_name text NOT NULL,
  field_type text NOT NULL DEFAULT 'short_text',
  category text NOT NULL DEFAULT 'כללי',
  is_required boolean NOT NULL DEFAULT false,
  is_visible boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  is_comparable boolean NOT NULL DEFAULT false,
  is_filterable boolean NOT NULL DEFAULT false,
  affects_scoring boolean NOT NULL DEFAULT false,
  order_index integer NOT NULL DEFAULT 0,
  options_json jsonb,
  is_builtin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, key_name)
);

ALTER TABLE public.property_field_definitions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view field definitions" ON public.property_field_definitions
  FOR SELECT TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can insert field definitions" ON public.property_field_definitions
  FOR INSERT TO authenticated WITH CHECK (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can update field definitions" ON public.property_field_definitions
  FOR UPDATE TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can delete field definitions" ON public.property_field_definitions
  FOR DELETE TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE TRIGGER update_field_definitions_updated_at
  BEFORE UPDATE ON public.property_field_definitions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Field values table (EAV for custom fields)
CREATE TABLE public.property_field_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  field_definition_id uuid NOT NULL REFERENCES public.property_field_definitions(id) ON DELETE CASCADE,
  value_text text,
  value_number numeric,
  value_boolean boolean,
  value_date date,
  value_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(property_id, field_definition_id)
);

ALTER TABLE public.property_field_values ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view field values" ON public.property_field_values
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_field_values.property_id
    AND is_workspace_member(p.workspace_id, auth.uid())
  ));

CREATE POLICY "Members can insert field values" ON public.property_field_values
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_field_values.property_id
    AND is_workspace_member(p.workspace_id, auth.uid())
  ));

CREATE POLICY "Members can update field values" ON public.property_field_values
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_field_values.property_id
    AND is_workspace_member(p.workspace_id, auth.uid())
  ));

CREATE POLICY "Members can delete field values" ON public.property_field_values
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.properties p
    WHERE p.id = property_field_values.property_id
    AND is_workspace_member(p.workspace_id, auth.uid())
  ));

CREATE TRIGGER update_field_values_updated_at
  BEFORE UPDATE ON public.property_field_values
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- MEDIA
-- =============================================

-- Property media table
CREATE TABLE public.property_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  visit_id uuid REFERENCES public.visits(id) ON DELETE SET NULL,
  uploaded_by uuid,
  file_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  file_size integer,
  is_cover boolean NOT NULL DEFAULT false,
  caption text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.property_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view property media" ON public.property_media
  FOR SELECT TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can insert property media" ON public.property_media
  FOR INSERT TO authenticated WITH CHECK (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can update property media" ON public.property_media
  FOR UPDATE TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can delete property media" ON public.property_media
  FOR DELETE TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

-- Storage bucket for property media
INSERT INTO storage.buckets (id, name, public) VALUES ('property-media', 'property-media', true);

-- Storage policies
CREATE POLICY "Authenticated users can upload property media"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'property-media');

CREATE POLICY "Anyone can view property media"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'property-media');

CREATE POLICY "Authenticated users can update property media"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'property-media');

CREATE POLICY "Authenticated users can delete property media"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'property-media');

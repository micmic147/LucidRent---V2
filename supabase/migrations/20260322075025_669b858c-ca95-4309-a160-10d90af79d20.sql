
-- Before-signing checklist items
CREATE TABLE public.property_before_signing_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  item_title_he text NOT NULL,
  item_description_he text,
  is_required boolean NOT NULL DEFAULT true,
  is_completed boolean NOT NULL DEFAULT false,
  completed_by_user_id uuid,
  completed_at timestamptz,
  notes text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(property_id, item_key)
);

CREATE INDEX idx_before_signing_property ON public.property_before_signing_items(property_id);

ALTER TABLE public.property_before_signing_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view before signing items"
  ON public.property_before_signing_items FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can insert before signing items"
  ON public.property_before_signing_items FOR INSERT TO authenticated
  WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can update before signing items"
  ON public.property_before_signing_items FOR UPDATE TO authenticated
  USING (public.is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can delete before signing items"
  ON public.property_before_signing_items FOR DELETE TO authenticated
  USING (public.is_workspace_member(workspace_id, auth.uid()));

CREATE TRIGGER update_before_signing_updated_at
  BEFORE UPDATE ON public.property_before_signing_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

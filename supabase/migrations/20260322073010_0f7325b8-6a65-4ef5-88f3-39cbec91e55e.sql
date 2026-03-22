
-- Activity timeline events
CREATE TABLE public.property_activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  actor_user_id uuid,
  event_type text NOT NULL,
  event_title_he text NOT NULL,
  event_description_he text,
  metadata_json jsonb,
  event_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.property_activity_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view activity events" ON public.property_activity_events
  FOR SELECT TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can insert activity events" ON public.property_activity_events
  FOR INSERT TO authenticated WITH CHECK (is_workspace_member(workspace_id, auth.uid()));

-- Follow-up reminders
CREATE TABLE public.property_follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_by_user_id uuid,
  assigned_to_user_id uuid,
  title_he text NOT NULL,
  description_he text,
  reminder_type text NOT NULL DEFAULT 'אחר',
  due_date date,
  status text NOT NULL DEFAULT 'pending',
  priority text NOT NULL DEFAULT 'בינונית',
  completed_at timestamptz,
  snoozed_until date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.property_follow_ups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view follow ups" ON public.property_follow_ups
  FOR SELECT TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can insert follow ups" ON public.property_follow_ups
  FOR INSERT TO authenticated WITH CHECK (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can update follow ups" ON public.property_follow_ups
  FOR UPDATE TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Members can delete follow ups" ON public.property_follow_ups
  FOR DELETE TO authenticated USING (is_workspace_member(workspace_id, auth.uid()));

-- Priority columns on properties
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS is_favorite boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_shortlisted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_top_candidate boolean NOT NULL DEFAULT false;

-- Indexes
CREATE INDEX idx_activity_events_property ON public.property_activity_events(property_id, event_at DESC);
CREATE INDEX idx_follow_ups_property ON public.property_follow_ups(property_id, status);
CREATE INDEX idx_follow_ups_workspace ON public.property_follow_ups(workspace_id, status, due_date);

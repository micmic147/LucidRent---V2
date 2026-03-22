
DROP POLICY IF EXISTS "Authenticated can insert workspaces" ON public.workspaces;
CREATE POLICY "Authenticated can insert workspaces" ON public.workspaces
  FOR INSERT TO authenticated WITH CHECK (owner_user_id = auth.uid());

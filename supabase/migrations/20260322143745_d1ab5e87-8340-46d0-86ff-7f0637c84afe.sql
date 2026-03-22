-- 1. Drop self-referencing workspace_members policies
DROP POLICY IF EXISTS "Workspace members can view each other" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace owners can insert members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace owners can update members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace owners can delete members" ON public.workspace_members;

-- 2. Recreate using is_workspace_member() (SECURITY DEFINER, bypasses RLS)
CREATE POLICY "Workspace members can view each other" ON public.workspace_members
  FOR SELECT TO authenticated
  USING (is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Workspace owners can insert members" ON public.workspace_members
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Workspace owners can update members" ON public.workspace_members
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "Workspace owners can delete members" ON public.workspace_members
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR is_workspace_member(workspace_id, auth.uid()));

-- 3. Fix profiles policy
DROP POLICY IF EXISTS "Workspace members can view profiles" ON public.profiles;
CREATE POLICY "Workspace members can view profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (workspace_id IS NULL OR is_workspace_member(workspace_id, auth.uid()));
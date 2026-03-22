
-- 1. Create owner-check function (SECURITY DEFINER to avoid recursion)
CREATE OR REPLACE FUNCTION public.is_workspace_owner(_workspace_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = _workspace_id
      AND user_id = _user_id
      AND role = 'owner'
      AND invitation_status = 'accepted'
  )
$$;

-- 2. Replace mutation policies (keep SELECT as-is)
DROP POLICY IF EXISTS "Workspace owners can insert members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace owners can update members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace owners can delete members" ON public.workspace_members;

-- INSERT: only owners can add members
CREATE POLICY "Workspace owners can insert members" ON public.workspace_members
  FOR INSERT TO authenticated
  WITH CHECK (is_workspace_owner(workspace_id, auth.uid()));

-- UPDATE: only owners can modify members
CREATE POLICY "Workspace owners can update members" ON public.workspace_members
  FOR UPDATE TO authenticated
  USING (is_workspace_owner(workspace_id, auth.uid()));

-- DELETE: owners can remove others, any member can remove themselves
CREATE POLICY "Workspace owners can delete members" ON public.workspace_members
  FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR is_workspace_owner(workspace_id, auth.uid()));

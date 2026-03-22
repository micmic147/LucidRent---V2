

# Fix: Restrict workspace_members Mutation Policies to Owners Only

## Problem
The INSERT, UPDATE, and DELETE policies on `workspace_members` use `(user_id = auth.uid() OR is_workspace_member(workspace_id, auth.uid()))`, which allows **any** workspace member to add, modify roles, or remove other members. This enables privilege escalation and unauthorized member management.

## Solution: DB Migration

Create a `is_workspace_owner()` SECURITY DEFINER function that checks the user has `role = 'owner'`, then use it in the mutation policies. The `invite-partner` edge function uses service-role client (bypasses RLS), so it won't be affected.

```sql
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

-- INSERT: only owners can add members (invite-partner uses service role, bypasses RLS)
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
```

## Impact
- **No code changes needed** — the `invite-partner` function uses service-role client which bypasses RLS entirely
- The `handle_new_user` trigger also uses SECURITY DEFINER, so new user signup still works
- Self-removal (leaving a workspace) is preserved in the DELETE policy

## Files Changed
1. **DB migration only** — 1 new function + 3 replaced policies


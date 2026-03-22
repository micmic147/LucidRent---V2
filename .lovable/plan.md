

# Fix Infinite Recursion in RLS Policies

## Root Cause
The `workspace_members` table has RLS policies that query `workspace_members` itself via subqueries, causing infinite recursion. Specifically:
- "Workspace members can view each other" — `EXISTS (SELECT 1 FROM workspace_members wm WHERE ...)`
- "Workspace owners can insert/update/delete members" — same pattern

When any table (like `profiles`) has a policy that queries `workspace_members`, it triggers `workspace_members`' own RLS, which queries `workspace_members` again → infinite loop → 500 error.

This breaks ALL profile queries, which means:
1. `OnboardingGate` can't read `onboarding_step` → always redirects to `/onboarding`
2. `Onboarding.tsx` can't read `onboarding_step` or `workspace_id` → can't save or complete
3. After completing onboarding, navigating to `/` triggers `OnboardingGate` which fails again → loop back to `/onboarding`

## Fix: DB Migration

Replace self-referencing policies on `workspace_members` with ones using the existing `is_workspace_member()` SECURITY DEFINER function (which bypasses RLS).

Also fix the `profiles` "Workspace members can view profiles" policy to use `is_workspace_member()`.

```sql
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
  USING (is_workspace_member(workspace_id, auth.uid()));
```

## No Code Changes Needed
Once the RLS recursion is fixed, all existing code (Onboarding, OnboardingGate, profile queries) will work correctly. The onboarding loop will be resolved because profile queries will succeed.

## Files Changed
1. **DB migration only** — fix 5 RLS policies (4 on `workspace_members`, 1 on `profiles`)


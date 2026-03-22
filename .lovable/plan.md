

# Implement Workspace Partner Invite System

## Problem
The invite function is a stub — it just shows a toast saying "בפיתוח". Need to build a real invite flow.

## Approach
Use Supabase Auth's `inviteUserByEmail` via an edge function (since it requires the service role key). The flow:

1. User enters partner's email in Settings
2. Frontend calls an edge function `invite-partner`
3. Edge function:
   - Looks up if the email already has an account in `auth.users`
   - **If exists**: adds them as a `workspace_member` with role `editor`, status `accepted`
   - **If not exists**: uses `supabase.auth.admin.inviteUserByEmail()` to send an invite email, and creates a `workspace_member` row with status `pending`
4. When the invited user signs up/logs in, a DB trigger or the edge function links them

**Simpler MVP approach** (recommended): Since the app already auto-creates a workspace on signup, the simplest working invite is:
1. Edge function receives email + workspace_id
2. Checks if user exists by email (query `auth.users`)
3. If exists: insert `workspace_member` row → done, partner sees the workspace
4. If not exists: insert a `pending_invites` row, and when that email signs up, a trigger adds them to the workspace

Actually, even simpler — we can avoid a new table by just using `workspace_members` with `invitation_status = 'pending'` and storing the email. But `workspace_members` requires a `user_id` (not null).

**Simplest working approach**: 
- Edge function looks up user by email in `auth.users`
- If found → insert into `workspace_members` with their user_id, status `accepted`
- If not found → return error saying "המשתמש/ת צריך/ה להירשם קודם ל-LucidRent"
- Update the invited user's profile to point to the shared workspace

This gets the core use case working (both partners sign up, then one invites the other).

## Files

### New: `supabase/functions/invite-partner/index.ts`
Edge function that:
- Receives `{ email, workspace_id }` 
- Uses service role to query `auth.users` by email
- If found: inserts `workspace_member` (editor, accepted), updates their profile's `workspace_id`
- If not found: returns friendly Hebrew error
- Validates the caller is an owner of the workspace

### Modify: `src/pages/Settings.tsx`
- Replace the stub `handleInvite` with a real call to the edge function
- Show success/error messages based on response

## No DB migration needed
The `workspace_members` table already supports the required structure.


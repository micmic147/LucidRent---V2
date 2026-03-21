

# Fix: Missing `on_auth_user_created` Trigger

## Root Cause

The trigger `on_auth_user_created` (which fires `handle_new_user()` on new signups) was created in migration `20260321190734` but the later migration `20260321191947` replaced the function without re-creating the trigger on `auth.users`. The trigger is now missing from the database entirely.

This means:
- New signups → no workspace, no profile, no workspace_members, no preferences created
- `useWorkspace` returns `null` → "לא נמצא מרחב עבודה" error everywhere
- Settings page shows "טוען..." forever (workspace_preferences query never returns data)

## Fix

### Database Migration
Create a new migration that re-attaches the trigger:

```sql
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

This is the only change needed. The function `handle_new_user()` already exists and is correct.

### Manual fix for the existing user
The existing user (d60bcfa9...) already has workspace data from when the trigger briefly existed, so no data repair is needed for them. Any new users created while the trigger was missing would need workspace data created manually, but based on the auth logs only this one user signed up.

## Files
- New database migration only (no code changes)




# Fix: Pending Invites Not Showing Email

## Root Cause

The two existing pending invites were created before the `invited_email` column migration ran. Their `invited_email` is `NULL`. The UI correctly tries `m.invited_email || getMemberName(m.user_id)` but both are empty/null, so it falls back to "משתמש".

## Fix

### 1. Database Migration — Backfill `invited_email` from auth.users

```sql
UPDATE public.workspace_members wm
SET invited_email = u.email
FROM auth.users u
WHERE wm.user_id = u.id
  AND wm.invited_email IS NULL
  AND wm.invitation_status = 'pending';
```

This fills in the email for all existing pending invites that were created before the column existed.

### 2. Settings.tsx — Remove unnecessary type cast

Replace `(m as any).invited_email` with `m.invited_email` since the generated types now include this field.

### Files Changed

| File | Change |
|------|--------|
| Migration | Backfill `invited_email` for existing pending invites |
| `src/pages/Settings.tsx` | Remove `(m as any)` cast on line 248 |




# Fix: Workspace Invitation Flow

## Root Causes Found

### 1. Client Error Handling Bug (Primary)
`supabase.functions.invoke()` returns `{ data: null, error: FunctionsHttpError }` for non-2xx responses. The current code does:
```js
if (error) {
  const msg = data?.error || "שגיאה בשליחת ההזמנה";
  // data is ALWAYS null here → always shows generic error
}
```
The actual Hebrew error message from the edge function (duplicate, not owner, etc.) is inside `error.context` (the Response object) and is never parsed. This is why every error shows the same generic message.

### 2. No Email Stored for Pending Invites
`workspace_members` has no `invited_email` column. For pending invites, the UI calls `getMemberName(user_id)` which looks up `profiles.display_name` — but invited users have empty display_name, so it shows "משתמש". There's no way to show which email was invited.

### 3. No Visual Separation Between Members and Pending Invites
Active members and pending invites are mixed in the same list with only a small badge difference.

## Fix Plan

### A. Database Migration — Add `invited_email` to `workspace_members`
```sql
ALTER TABLE workspace_members ADD COLUMN invited_email text;
```

### B. Edge Function — Store `invited_email` on insert
In `invite-partner/index.ts`, add `invited_email: normalizedEmail` to the insert payload. Also add request-level logging for debugging.

### C. Client Error Handling — Parse edge function error responses
In `handleInvite()`, when `error` is returned, parse the response body from the error context to extract the actual Hebrew message:
```js
if (error) {
  let msg = "שגיאה בשליחת ההזמנה";
  try {
    const body = await error.context?.json();
    if (body?.error) msg = body.error;
  } catch {}
  toast.error(msg);
}
```

### D. UI Improvements in Settings.tsx Members Section
- Split members list into two groups: **חברים פעילים** (active) and **הזמנות ממתינות** (pending)
- For pending invites, show `invited_email` instead of "משתמש"
- Add client-side email validation before sending
- Add loading spinner on invite button

### Files Changed

| File | Change |
|------|--------|
| Migration | Add `invited_email` column to `workspace_members` |
| `supabase/functions/invite-partner/index.ts` | Store `invited_email`, add logging |
| `src/pages/Settings.tsx` | Fix error handling, split members/invites UI, email validation |


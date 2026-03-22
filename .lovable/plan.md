

# Fix: Invite Partner Edge Function Crashing

## Root Cause

The `invite-partner` edge function uses `callerClient.auth.getClaims(token)` (line 33). This method was added very recently to supabase-js and may not be available in the version resolved by `esm.sh/@supabase/supabase-js@2`. The function crashes before any application code runs, which explains:

- Only "booted" logs visible — no request-level logs at all
- The generic "שגיאה בשליחת ההזמנה" error shown to the user
- The error toast visible in the screenshot

## Fix

Replace `getClaims(token)` with `getUser(token)` — the standard, stable method that works across all supabase-js v2 versions. This does the same thing (validates the JWT and extracts the user ID) but is universally available.

### Changes in `supabase/functions/invite-partner/index.ts`

Replace lines 32-40:
```typescript
// Before (broken):
const token = authHeader.replace("Bearer ", "");
const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
if (claimsError || !claimsData?.claims) { ... }
const callerUserId = claimsData.claims.sub;

// After (fixed):
const { data: { user: callerUser }, error: userError } = await callerClient.auth.getUser();
if (userError || !callerUser) { ... }
const callerUserId = callerUser.id;
```

This is a single-file, 4-line change. No other files affected.


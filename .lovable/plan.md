

# Fix Onboarding "Workspace Not Found" Error

## Root Cause
The `handleStep2Save` function in `Onboarding.tsx` queries the user's profile for `workspace_id`. If the query returns null (due to a timing issue, RLS edge case, or the profile not being fully set up yet), it shows "שגיאה — לא נמצא מרחב חיפוש" and blocks progress.

The code also doesn't log the actual error from the Supabase query, making debugging harder.

## Fix: `src/pages/Onboarding.tsx`

1. **Load workspace_id once on mount** (alongside the `onboarding_step` check) and store it in state. This avoids a second query during save and lets us show a clear state if workspace is missing.

2. **Add retry logic**: If workspace_id is null on mount, retry up to 3 times with 1s delay (handles trigger timing race condition).

3. **Add error logging**: Log the actual Supabase error when the profile query fails.

4. **Move city/budget save to step 1 → step 2 transition** so that if step 2 save fails, step 1 data is already persisted. Currently `handleStep1Next` saves nothing — if the user completes step 1 and the step 2 save fails, city/budget data is lost.

5. **Split saves**: `handleStep1Next` saves city + budgets to workspace/workspace_preferences. `handleStep2Save` saves only requirements. This makes each step independently robust.

Specific changes:
- In the `useEffect` load function: also fetch and store `workspace_id` in state, with retry
- `handleStep1Next` → becomes async, saves city + budgets before advancing
- `handleStep2Save` → only saves mamad/parking/elevator/bedrooms/notes
- Better error messages with console.error for debugging

## AddProperty Check
AddProperty.tsx looks correct — rooms field is present, validation logic works, workspace comes from context. No changes needed there.


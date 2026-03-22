

# First-Time User Onboarding Flow

## Architecture

Use the `profiles` table to track onboarding state by adding an `onboarding_step` column (text, default `'pending'`). Values: `pending` → `setup` → `completed`. This replaces the localStorage-based `OnboardingModal` with a DB-driven flow.

Email verification is already handled by Supabase Auth (auto-confirm is NOT enabled). The existing signup flow sends a verification email. No changes needed there.

## Database Migration

Add column to `profiles`:
```sql
ALTER TABLE public.profiles ADD COLUMN onboarding_step text NOT NULL DEFAULT 'pending';
```

Set existing users to `'completed'` so they skip onboarding:
```sql
UPDATE public.profiles SET onboarding_step = 'completed' WHERE onboarding_step = 'pending';
```

The `handle_new_user` trigger already inserts into `profiles` — new users will get `'pending'` by default.

## New File: `src/pages/Onboarding.tsx`

A full-page onboarding wizard (not a modal). Three steps rendered as cards with progress dots:

**Step 1 — Search Basics** (saves to `workspace_preferences` + `workspaces.city_focus`):
- עיר מועדפת (text input or city autocomplete)
- תקציב מינימום (number input → `borderline_budget`)
- תקציב מקסימום (number input → `max_budget`)

**Step 2 — Key Requirements** (saves to `workspace_preferences`):
- ממ"ד חובה — YesNoSelector → `mamad_required`
- חניה חובה — YesNoSelector → `parking_required`
- מעלית חובה — YesNoSelector → `elevator_required`
- מינימום חדרים — select 1-6+ → `minimum_bedrooms`
- משהו נוסף שחשוב לי — textarea → `deal_breakers_notes`

On completing Step 2, update `profiles.onboarding_step = 'setup'`.

**Step 3 — Welcome Explainer** (static content):
- Welcome message, what LucidRent does, how to start, tips
- CTA buttons: "הוספת נכס ראשון" → `/properties/new`, "מעבר ללוח הבקרה" → `/`
- On any CTA click, update `profiles.onboarding_step = 'completed'`

## Modified File: `src/App.tsx`

Add `/onboarding` route (protected but outside `AppLayout`).

Update `ProtectedRoute` to check `onboarding_step`:
- Fetch the user's profile `onboarding_step`
- If `pending` or `setup` → redirect to `/onboarding`
- If `completed` → render children normally
- The onboarding page itself is exempt from this redirect

## Modified File: `src/pages/Auth.tsx`

After successful signup (when `data.session` is null, meaning verification needed), the existing `signupSuccess` state already shows the verification message. This is correct — no major changes needed. Just ensure the "resend verification" action works by adding a "שלח שוב" button that calls `supabase.auth.resend({ type: 'signup', email })`.

## Modified File: `src/pages/Dashboard.tsx`

Remove `<OnboardingModal />` import and usage — replaced by the onboarding page flow.

## File to Delete/Deprecate: `src/components/OnboardingModal.tsx`

No longer needed — the onboarding is now a full page, not a modal.

## Flow Summary

```text
Signup → Verification Email → Verify → Login
  → ProtectedRoute checks profile.onboarding_step
  → 'pending' → /onboarding (Step 1 → Step 2 → Step 3)
  → 'setup' → /onboarding (resumes at Step 2 or 3)
  → 'completed' → normal app
```

## Files Changed
1. **DB migration**: Add `onboarding_step` to profiles, backfill existing users
2. **New**: `src/pages/Onboarding.tsx` — full-page 3-step wizard
3. **Modify**: `src/App.tsx` — add route + onboarding gating in ProtectedRoute
4. **Modify**: `src/pages/Auth.tsx` — add resend verification button
5. **Modify**: `src/pages/Dashboard.tsx` — remove OnboardingModal
6. **Delete content from**: `src/components/OnboardingModal.tsx` — no longer used


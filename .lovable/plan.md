

# Full Product Audit & Fix Plan — LucidRent MVP

## Audit Summary

Reviewed all 15+ screens, components, database, and flows. The app is structurally solid with good Hebrew RTL, consistent branding, clean scoring engine, and well-organized tabs. Below are the specific issues found that need fixing.

---

## Issues Found & Fixes

### Critical

**1. `handle_new_user` trigger on auth.users is MISSING**
The migration `20260321195949` creates triggers on public tables but never creates the critical `on_auth_user_created` trigger on `auth.users`. Without this, new signups fail to create workspace/profile/preferences — the app is broken for new users.
- **Fix**: New migration adding `CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()`

**2. Settings invite flow is broken**
Line 150 in Settings.tsx uses `user.id` (current user's ID) as the `user_id` for the invited member. This creates a duplicate workspace_members entry for the current user, hitting the unique constraint. The invite system can't work this way.
- **Fix**: Remove the broken invite insert. Replace with a simple "pending invites" note stored in workspace notes or a toast explaining this is coming soon. Or: create a proper `workspace_invites` approach using email field.

### High

**3. PropertyFinancialsTab has duplicate `budgetBadgeClass`**
Lines 11-16 define a local `budgetBadgeClass` function instead of importing from `@/lib/constants`.
- **Fix**: Import from constants, remove local duplicate.

**4. Profile page has no loading state**
When profile data is loading, nothing is shown — no spinner, no skeleton.
- **Fix**: Add loading check like other pages.

**5. PropertyDetail uses `budgetBadgeClass` import but it's the function, not the one that returns a class for Badges with bg**
Line 18 imports `budgetBadgeClass` from constants but the usage on line ~80 needs review to ensure it produces the right styling.
- **Fix**: Verify usage is correct (it is — used in header badge).

### Medium

**6. Comparison page — workspace_members RLS prevents seeing other members**
The `workspace_members` SELECT policy only allows `user_id = auth.uid()`. The Compare page queries members to find profiles but can only see your own membership. This means the Settings member list also only shows the current user.
- **Fix**: New migration adding a SELECT policy on workspace_members allowing members of the same workspace to see each other.

**7. No `success-foreground` / `warning-foreground` CSS variables**
Tailwind config defines `success` and `warning` as simple strings. Classes like `bg-success` work but `text-success-foreground` doesn't exist. The `bg-destructive text-destructive-foreground` pattern used for critical severity badges (constants.ts line 33) won't work for success/warning equivalents — but checking usage, only `bg-success/10 text-success` patterns are used, which work fine. The one issue: `severityColors` for "קריטית" uses `bg-destructive text-destructive-foreground` which works. No fix needed.

**8. Dashboard `ArrowLeft` import unused**
Line 12 imports `ArrowLeft` but it's never used.
- **Fix**: Remove unused import.

### Low / Polish

**9. `PropertyDetail` date display** — `next_action_due_date` shown as raw ISO string instead of formatted Hebrew date.
- **Fix**: Format with `toLocaleDateString("he-IL")`.

**10. Settings save button not sticky on mobile** — user must scroll all the way down past many sections to save.
- **Fix**: Make save button sticky at bottom like VisitForm.

---

## Implementation Plan

### Step 1: Database migration — auth trigger + workspace_members RLS
- Add `on_auth_user_created` trigger on auth.users
- Add SELECT policy on workspace_members for same-workspace visibility

### Step 2: Fix Settings.tsx invite flow
- Replace broken invite logic with a placeholder approach that stores invitation email in a toast/note, or disable the broken insert and show informational message

### Step 3: Fix PropertyFinancialsTab.tsx
- Import `budgetBadgeClass` from constants, remove local duplicate

### Step 4: Fix Profile.tsx
- Add loading state

### Step 5: Fix Dashboard.tsx
- Remove unused `ArrowLeft` import

### Step 6: Fix PropertyDetail overview date formatting
- Format `next_action_due_date` in PropertyOverviewTab

### Step 7: Fix Settings save button positioning
- Make save button sticky on mobile

---

## Files to Modify
- `src/pages/Settings.tsx` — fix invite flow, sticky save button
- `src/pages/Profile.tsx` — add loading state
- `src/pages/Dashboard.tsx` — remove unused import
- `src/components/property/PropertyFinancialsTab.tsx` — use shared constants
- `src/components/property/PropertyOverviewTab.tsx` — format date

## Database Changes
- Migration: auth trigger + workspace_members RLS policy

## What Remains for Phase 2
- Real email invitation system (requires edge function + email service)
- Dark mode support
- Push notifications for due actions
- Image upload for properties/visits
- Export/PDF report generation
- Advanced analytics dashboard

## Production Readiness Verdict
**MVP-ready for controlled use** — after these fixes, the app handles the full rental search lifecycle with proper data isolation, scoring, collaboration foundation, and Hebrew RTL support. The main gap is the invite flow which needs a real backend implementation for multi-user onboarding.


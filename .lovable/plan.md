

# Audit Results — Full Application Review

## Overall Assessment
The application is architecturally solid with a well-structured codebase. The 13-table data model is correctly implemented with proper RLS. The Hebrew RTL foundation, scoring engine, and all CRUD flows are in place. Below are the specific issues found and fixes needed.

---

## Issues Found

### 1. Compare.tsx — React key warning (Bug)
Lines 273 and 286 use React fragments (`<>...</>`) inside a `.map()` without keys. This causes React warnings.
**Fix**: Add `key` prop to fragments using `<Fragment key={...}>`.

### 2. Dashboard.tsx — Division by zero / NaN potential (Bug)
Lines 97-101: `avgCost` and `avgScore` calculations can produce `NaN` when the filtered array (properties with non-null values) is empty due to the `|| 0` fallback being on the wrong expression.
**Fix**: Guard the denominator properly.

### 3. PropertyEdit.tsx — Sends read-only/system fields in update (Bug)
Line 67: Destructures only `id`, `created_at`, `workspace_id` but sends other system fields like `updated_at`, `created_by`, `asking_rent`, `total_monthly_cost`, `notes`, `title` columns that might conflict. The `...updateData` spread sends everything.
**Fix**: Explicitly exclude all system/computed fields from the update payload.

### 4. Auth.tsx — Signup navigates to "/" before email verification (UX Issue)
Line 35: After signup, immediately navigates to "/" but email might need verification. Should show a confirmation message instead.
**Fix**: Show "check your email" message after signup instead of navigating.

### 5. Settings.tsx — Profiles RLS prevents reading other members' names (Data Issue)
The profiles table has RLS `user_id = auth.uid()` for SELECT. The Settings page tries to read other members' display names via `.in("user_id", userIds)` which will only return the current user's profile.
**Fix**: Create a security definer function `get_workspace_member_profiles(workspace_id)` that returns profiles for workspace members, or add an RLS policy allowing workspace members to see each other's profiles.

### 6. Compare.tsx — Same profiles RLS issue
Line 55: Same issue as Settings — querying profiles for workspace members will only return the current user due to RLS.

### 7. No DB triggers exist (Infrastructure Gap)
The `<db-triggers>` section shows "There are no triggers in the database" — meaning:
- `handle_new_user` trigger on auth.users INSERT is missing
- `auto_create_property_questions` trigger on properties INSERT is missing
- `handle_visit_insert` trigger on visits INSERT is missing
- `update_updated_at_column` triggers are missing

The functions exist but the triggers connecting them are gone. This means:
- New signups won't auto-create workspace/profile/preferences
- New properties won't auto-generate questions
- Visits won't auto-update property activity or auto-create moisture red flags
- `updated_at` won't auto-update

**Fix**: Create a migration to add all required triggers.

### 8. Minor UI Issues
- No dark mode CSS variables defined (only light mode in index.css) — acceptable for MVP
- Dashboard status filter on line 281 checks for statuses "חדש", "בבדיקה", "מתקדם", "סופי", "נדחה" but actual statuses include "ליצירת קשר", "ביקור נקבע", "בוקר", "במשא ומתן", "מועמד מוביל", "נחתם" — so the status breakdown shows incomplete data
- Profile page has no route in bottom nav (accessible but not directly navigable from nav — only from settings)

---

## Proposed Fixes (Priority Order)

### Critical — DB Triggers (must fix, app is broken without them)
Create a migration adding all 6 triggers:
1. `on_auth_user_created` → calls `handle_new_user()`
2. `on_property_created` → calls `auto_create_property_questions()`
3. `on_visit_created` → calls `handle_visit_insert()`
4. `update_updated_at` triggers on all relevant tables

### Critical — Profiles RLS for workspace collaboration
Add RLS policy: workspace members can view each other's profiles. Or create a security definer function.

### High — Auth signup flow
Show email verification message instead of navigating on signup.

### High — Compare.tsx React key fix
Add proper keys to fragments.

### High — Dashboard avg calculation fix
Fix NaN potential in avgCost/avgScore.

### Medium — PropertyEdit cleanup
Exclude system fields from update payload.

### Medium — Dashboard status breakdown
Use the actual Hebrew status values instead of shortened ones.

---

## Implementation Plan

### Step 1: Database migration for missing triggers
Create triggers for `handle_new_user`, `auto_create_property_questions`, `handle_visit_insert`, and `update_updated_at_column` on all tables.

### Step 2: Profiles RLS fix
Add a new RLS policy on profiles: `workspace members can view profiles` using `is_workspace_member` check through the profiles.workspace_id.

### Step 3: Fix Auth.tsx signup flow
After signup, show a message "בדקו את האימייל שלכם לאימות החשבון" instead of navigating.

### Step 4: Fix Compare.tsx React keys
Import `Fragment` and use `<Fragment key={userId}>` instead of bare `<>`.

### Step 5: Fix Dashboard.tsx calculations
Guard avgCost and avgScore against division by zero.

### Step 6: Fix Dashboard status breakdown
Use correct Hebrew status values.

### Step 7: Fix PropertyEdit.tsx
Explicitly list fields to update rather than spreading everything.

---

## Files to Modify
- `src/pages/Auth.tsx` — signup verification message
- `src/pages/Dashboard.tsx` — avg calc fix + status labels
- `src/pages/Compare.tsx` — React Fragment keys
- `src/pages/PropertyEdit.tsx` — clean update payload

## Database Changes
- Migration: Add 6 missing triggers
- Migration: Add profiles RLS policy for workspace member visibility


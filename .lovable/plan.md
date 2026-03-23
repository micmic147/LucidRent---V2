

# Plan: Enhanced User Profile Page

## Current State
- Profile page exists at `/profile` with only name editing and logout
- No nav link to profile (only reachable via direct URL)
- `profiles` table has: `user_id`, `workspace_id`, `display_name`, `onboarding_step`
- No personal phone or preferred locations columns

## Changes

### A. Database Migration
Add personal profile columns to `profiles`:
```sql
ALTER TABLE profiles
  ADD COLUMN phone text,
  ADD COLUMN preferred_cities text[] DEFAULT '{}',
  ADD COLUMN preferred_neighborhoods text[] DEFAULT '{}',
  ADD COLUMN personal_notes text;
```

### B. `src/pages/Profile.tsx` — Full Redesign
Expand from a minimal name-only card into a proper multi-section profile page:

**Section 1 — פרטים אישיים (Personal Details)**
- Display name (editable, existing)
- Email (read-only, shown from auth user)
- Phone (editable, new)

**Section 2 — אזורים מועדפים (Preferred Locations)**
- Preferred cities (tag-style input with add/remove)
- Preferred neighborhoods (tag-style input with add/remove)

**Section 3 — הערות אישיות (Personal Notes)**
- Free text area for personal notes/preferences

**Section 4 — סביבת עבודה (Workspace Info)**
- Current workspace name (read-only display)

**Section 5 — חשבון (Account)**
- Logout button

All sections save independently or via a single save button. Email change is NOT supported (shown read-only) to avoid auth complexity.

### C. `src/components/AppLayout.tsx` — Add Profile Link
Add a user avatar/icon button in the top header bar that navigates to `/profile`.

| File | Change |
|------|--------|
| Migration | Add `phone`, `preferred_cities`, `preferred_neighborhoods`, `personal_notes` to profiles |
| `src/pages/Profile.tsx` | Full redesign with multiple sections |
| `src/components/AppLayout.tsx` | Add profile icon in header |


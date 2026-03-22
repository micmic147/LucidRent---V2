

# Fix: User Name Persistence & "Share with Friends" Feature

## Issue 1: User Name Not Displayed Correctly

### Root Cause

The `handle_new_user` trigger correctly reads `display_name` from `raw_user_meta_data` and saves it to `profiles.display_name`. **However**, there are two problems:

1. **Invited users get empty display_name**: When `inviteUserByEmail()` is called, the trigger fires with metadata `{ invited_to_workspace: ... }` — no `display_name`. The `COALESCE` returns `''` (empty string). In the Dashboard, `profile?.display_name || "משתמש"` treats empty string as falsy → shows "משתמש". But the real issue is **there's no way for invited users to set their name** after they join.

2. **Onboarding doesn't collect the name**: The onboarding flow (step 0, step 1, step 2) collects city, budget, and preferences — but **never asks for the user's name**. So even for regular signup users, if their `display_name` metadata was somehow lost or empty, there's no recovery.

3. **Profile page is read-only**: `Profile.tsx` shows the name but provides no edit capability.

### Fix

1. **Add name field to Onboarding step 0** — pre-fill from profile, save to `profiles.display_name` on step completion. This ensures every user (new signup or invited) has a chance to set their name.

2. **Add name editing to Profile page** — let users update their `display_name` at any time.

3. **Improve invite-partner to pass display_name when inviting existing users** — when inviting an already-registered user, their name is already set. For new invited users, the onboarding flow will catch them.

4. **Fix the greeting fallback** — use `user?.user_metadata?.display_name` as secondary fallback before "משתמש".

### Files Changed

| File | Change |
|------|--------|
| `src/pages/Onboarding.tsx` | Add display_name input to step 0, save to profiles table |
| `src/pages/Profile.tsx` | Add editable name field with save button |
| `src/pages/Dashboard.tsx` | Improve fallback chain for greeting |

---

## Issue 2: "Share with Friends" Feature

### Root Cause

**There is no "Share with Friends" feature in the app.** The closest functionality is the **"חברי חיפוש" (search partners)** section in Settings page, which allows inviting a partner by email via the `invite-partner` edge function.

The user likely refers to one of:
- (a) The invite partner flow in Settings, which DOES exist and works (sends invite email)
- (b) A missing general "share the app with a friend" feature (e.g., share link, Web Share API)

Since the invite flow already exists in Settings, the gap is that there's **no easy-to-find "share" action** outside of the deeply-nested Settings page. Users likely can't find it.

### Fix

1. **Add a "Share / Invite" action to the Dashboard** — a prominent button or card that either:
   - Opens native share (Web Share API) with the app URL for general sharing
   - Links to the Settings invite section for workspace partner invites

2. **Add a share/invite card on the empty dashboard state** — when users have 0 properties, suggest inviting a partner

3. **Implement a general "share app" action** using Web Share API with fallback to clipboard copy, sharing the app URL (`https://lucid-rent-maps.lovable.app`) with a Hebrew message

### Files Changed

| File | Change |
|------|--------|
| `src/pages/Dashboard.tsx` | Add invite partner card + share app button |
| `src/lib/shareUtils.ts` | New: share/copy utility with Web Share API + clipboard fallback |

---

## Cross-Cutting Improvements

1. **Profile hydration safety** — Dashboard already uses react-query with `enabled: !!user`, which is correct. No timing issue.
2. **Existing users without name** — onboarding `completed` users who already passed onboarding won't see it again, but they can edit their name on the Profile page.

## Summary of All Files

| File | Change |
|------|--------|
| `src/pages/Onboarding.tsx` | Add display_name input to step 0, persist to profiles |
| `src/pages/Profile.tsx` | Add editable name field |
| `src/pages/Dashboard.tsx` | Better name fallback + share/invite card |
| `src/lib/shareUtils.ts` | New: Web Share API + clipboard utility |


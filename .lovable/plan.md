

# Fix: Invited Users Can't Sign Up or Log In

## Root Cause

When you invite a partner via "חברי חיפוש", the `invite-partner` edge function calls `inviteUserByEmail()` which **creates a user record** in the auth system with no password. This causes:

1. **Sign up fails** — "משתמש כבר רשום" because the user record already exists
2. **Login fails** — "פרטי התחברות שגויים" because no password was ever set
3. **Invite email link expired** — the auth logs show "Email link is invalid or has expired"

The invited user is stuck with no way in.

## Solution

Two changes are needed:

### 1. Add Password Reset Flow (missing entirely)

Create a "Forgot Password" link on the Auth page and a `/reset-password` page where users can set a new password. This is the standard recovery path for invited users whose link expired.

- **Auth.tsx**: Add "שכחתי סיסמה" link → calls `supabase.auth.resetPasswordForEmail()`
- **New page `ResetPassword.tsx`**: Listens for `PASSWORD_RECOVERY` event, shows a "set new password" form, calls `supabase.auth.updateUser({ password })`
- **App.tsx**: Add `/reset-password` as a public route

### 2. Better Error Message for Invited Users

When signup returns "User already registered", show a specific message explaining they were already invited and should check their email or use "שכחתי סיסמה" to set a password.

Update `translateAuthError` and the signup error handling in Auth.tsx to detect this case and show a helpful message with a link to password reset.

## Files Changed

| File | Change |
|------|--------|
| `src/pages/ResetPassword.tsx` | New page — password reset form |
| `src/pages/Auth.tsx` | Add forgot password link + better invited-user error message |
| `src/lib/constants.ts` | Update "User already registered" translation |
| `src/App.tsx` | Add `/reset-password` route |


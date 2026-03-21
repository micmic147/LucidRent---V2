

# Plan: Enable Auto-Confirm + Full Testing Pass

## Current State
- All 25 database triggers are confirmed active and working
- The comparison page code is solid with grouped rows, decision summary, and personal ratings
- Auth is working but requires email verification (blocking testing)

## What Needs to Happen

### 1. Enable Auto-Confirm Email Signups
Update `supabase/config.toml` to add auth configuration that enables auto-confirm:
```toml
[auth]
enable_signup = true

[auth.email]
enable_confirmations = false
```

This will allow new signups to immediately log in without email verification, enabling us to test all flows.

### 2. Update Auth.tsx Signup Flow
Currently after signup, the code shows a "check your email" message. With auto-confirm enabled, signup should instead log the user in directly and navigate to `/`. Need to update the signup handler to check if the session is immediately available after signup.

### 3. No Changes Needed to Compare Page
The comparison page code is well-structured with:
- Property selector with budget/red-flag badges
- Grouped comparison rows (basics, requirements, quality, scores)
- Best/worst highlighting
- Hard constraint warnings
- Personal ratings section with Fragment keys
- Decision support summary

It will work correctly once we have properties to test with.

## Files to Modify
- `supabase/config.toml` — add auth auto-confirm config
- `src/pages/Auth.tsx` — handle auto-confirmed signup (navigate instead of showing email message)

## No database changes needed


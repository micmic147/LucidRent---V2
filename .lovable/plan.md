

# Fix Plan: Map, Google OAuth 404, and Missing Properties

## Three Root Causes Found

### Issue 1: Map shows "מפתח Google Maps לא הוגדר"
**Root cause**: `VITE_GOOGLE_MAPS_API_KEY` is stored as a Lovable Cloud secret, but secrets are only available to edge functions — NOT to the Vite client build. The `.env` file is auto-generated with only `VITE_SUPABASE_*` variables.

**Fix**: Create a tiny edge function `get-maps-key` that returns the `GOOGLE_MAPS_API_KEY` to authenticated users. The client fetches it once on mount instead of reading a non-existent env var.

### Issue 2: Google OAuth redirects to 404
**Root cause**: The PWA service worker intercepts the `/~oauth` callback URL and serves the cached SPA shell. Since no route matches `/~oauth`, the app renders the `NotFound` page.

**Fix**: Add `navigateFallbackDenylist: [/^\/~oauth/]` to the PWA workbox config in `vite.config.ts` so the OAuth callback always hits the network.

### Issue 3: Properties not displayed
**Root cause**: The `ensure_current_user_workspace` RPC resolves pending invites and sets `joined_at = now()`. Then it picks "most recently joined" workspace. For users who accepted an invite, this always picks the **invited** workspace (which has 0 properties) instead of their **owned** workspace (which has all their data). User `d60bcfa9` owns workspace `bc495e70` (3 properties) but profile points to `f65da17c` (0 properties for them).

**Fix**: Update the RPC to prefer the workspace where the user is `owner` before falling back to most recently joined. Also fix the current data by updating affected profiles.

---

## Changes

### A. `vite.config.ts` — Fix Google OAuth 404
Add `navigateFallbackDenylist: [/^\/~oauth/]` to the workbox config.

### B. New edge function `supabase/functions/get-maps-key/index.ts`
Returns `GOOGLE_MAPS_API_KEY` to authenticated users. Simple 20-line function.

### C. `src/lib/constants.ts` + `src/pages/SearchMap.tsx` — Fetch map key at runtime
Remove the broken `import.meta.env.VITE_GOOGLE_MAPS_API_KEY` pattern. Instead, `SearchMap` fetches the key from the edge function on mount.

### D. Database migration — Fix workspace resolution RPC
Update `ensure_current_user_workspace` to prefer owned workspaces. Also fix existing profile data for affected users.

### E. `src/components/map/PropertyMap.tsx` — No changes needed

| File | Change |
|------|--------|
| `vite.config.ts` | Add `navigateFallbackDenylist` for `/~oauth` |
| `supabase/functions/get-maps-key/index.ts` | New: return maps API key for authed users |
| `src/lib/constants.ts` | Remove broken `VITE_GOOGLE_MAPS_API_KEY` usage |
| `src/pages/SearchMap.tsx` | Fetch map key from edge function |
| Migration SQL | Fix RPC to prefer owned workspace; fix profile data |


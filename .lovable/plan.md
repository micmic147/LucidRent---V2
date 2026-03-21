

# Welcome Screen & Branding Enhancement for LucidRent

## Overview
Create a polished welcome/landing page as the new entry point, update routing so unauthenticated users land on the welcome page instead of the login form, and improve the Auth page styling to match.

## Changes

### 1. New Welcome Page — `src/pages/Welcome.tsx`
A full branded landing page with 6 sections, all Hebrew RTL:

**Section 1 — Hero**: Logo, brand name, headline ("הדרך החכמה לנהל את חיפוש הדירה שלכם"), subheadline, two CTAs (התחברות / פתיחת חשבון). Soft gradient background using primary blue tones.

**Section 2 — Features**: 5 benefit cards with Lucide icons (Building2, GitCompare, ClipboardCheck, ShieldAlert, Calculator). Titles and descriptions as specified. Subtle card styling with hover effects.

**Section 3 — Why it helps**: Relatable pain-point paragraph explaining the chaos of apartment hunting. Warm background section.

**Section 4 — How it works**: 3 numbered steps in a horizontal/stacked layout (add apartments → document visits → compare & decide).

**Section 5 — Trust**: 4 short trust points as badges/pills (personal or couple use, organized search, clear picture, built for decisions).

**Section 6 — Final CTA**: Closing headline + two buttons, matching hero style.

Visual approach:
- Alternating section backgrounds (white, soft blue-gray, white, soft blue-gray)
- Cards with subtle shadows and rounded corners
- Primary blue accents from the existing design system
- Logo used prominently in hero and subtly in footer area
- Responsive: stacked on mobile, side-by-side grids on desktop

### 2. Routing Update — `src/App.tsx`
- Add `/welcome` route pointing to the new Welcome page (public)
- Change `PublicRoute` redirect: when no user, `/auth` stays as-is, but add a new route
- Add Welcome as a public route, redirect unauthenticated root `/` visitors or make Welcome the default landing
- Specifically: unauthenticated users hitting `/` or `/welcome` see Welcome page
- `/auth` still works directly (linked from Welcome CTAs with query params `?mode=login` / `?mode=signup`)

New routing logic:
- `/welcome` → Welcome page (public, redirects to `/` if logged in)
- `/auth` → Auth page (public, redirects to `/` if logged in) 
- `/` → Dashboard (protected, redirects to `/welcome` if not logged in)

### 3. Auth Page Enhancement — `src/pages/Auth.tsx`
- Accept `?mode=signup` query param to default to signup form
- Add subtle branded background (matching welcome page style) instead of plain white
- Keep existing functionality intact
- Add "חזרה" link back to welcome page
- Slightly enhance the card with better shadow and spacing

### 4. Minor CSS additions — `src/index.css`
- Add a subtle gradient utility class for the welcome page hero section
- No changes to existing CSS variables

## Files to Create
- `src/pages/Welcome.tsx`

## Files to Modify
- `src/App.tsx` — add Welcome route, update unauthenticated redirect
- `src/pages/Auth.tsx` — accept mode param, improve styling, add back link
- `src/index.css` — optional subtle gradient class

## What Will NOT Change
- All existing app functionality (dashboard, properties, settings, etc.)
- Database schema
- Auth logic (signup, login, email verification)
- AppLayout and bottom navigation
- Any existing components or hooks


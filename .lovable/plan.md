

# Help Center + Onboarding Modal

## Overview
Add a dedicated Help Center page (`/help`) and a first-time onboarding modal that appears once for new users on the Dashboard. Use `localStorage` for onboarding persistence (no DB migration needed).

## New Files

### 1. `src/pages/Help.tsx`
Full Help Center page with structured Hebrew content sections:
- **מהי LucidRent?** — product explanation card
- **מאיפה מתחילים?** — 4-step getting started visual flow with numbered steps
- **איך משתמשים באפליקציה?** — feature cards (properties, visits, contacts, comparison, map, red flags, follow-ups, before signing) using icons
- **שאלות נפוצות** — accordion FAQ with ~12 questions using the existing `Accordion` component
- **טיפים לשימוש חכם** — tips list with checkmark icons
- **אם משהו לא עובד** — troubleshooting card

Design: Cards for sections, accordion for FAQ, clean spacing, RTL, icons from lucide-react.

### 2. `src/components/OnboardingModal.tsx`
A multi-step (3 steps) Dialog modal:
- **Step 1**: Welcome — logo, headline "ברוכים הבאים ל־LucidRent", brief explanation
- **Step 2**: How to start — 4 numbered steps with icons
- **Step 3**: Next actions — CTA buttons: "הגדרת העדפות", "הוספת נכס ראשון", "מעבר ללוח הבקרה"

Persistence: check `localStorage.getItem('lucidrent_onboarding_seen')`. Set on dismiss/complete. Step indicators (dots) at the bottom.

## Modified Files

### 3. `src/App.tsx`
- Import Help page
- Add route: `<Route path="/help" element={<Help />} />` inside the protected layout

### 4. `src/components/AppLayout.tsx`
- Add `HelpCircle` icon to nav items: `{ path: "/help", label: "עזרה", icon: HelpCircle }`

### 5. `src/pages/Dashboard.tsx`
- Import and render `<OnboardingModal />` at the top of the Dashboard component
- The modal self-manages its visibility via localStorage

## Technical Details
- No database changes — onboarding state stored in localStorage
- All content hardcoded in Hebrew (no external CMS)
- FAQ uses existing `Accordion`/`AccordionItem`/`AccordionTrigger`/`AccordionContent` components
- Help page uses existing `Card` components for visual consistency
- Onboarding modal uses existing `Dialog` component
- Step indicators: small dots showing current step


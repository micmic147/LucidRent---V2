

# Upgrade Plan: Quick Add, Property Detail, Visit Form

## Current State Assessment

The 3 screens are functional but need UX refinement for production use:

**Quick Add**: Works but missing neighborhood field, no "save & continue editing" option, no success animation, single submit button only.

**Property Detail**: Has 7 tabs with dual-row mobile layout. Missing: "פרטים בסיסיים" tab (edit-like basic details view), data completion indicator in header, status/decision quick-change from header, red flag count badge in header, stronger overview with next action visibility.

**Visit Form**: Functional checklist but flat structure — all checks in one card, no sectioned grouping, no visit time field, no sticky save button, no progressive disclosure of sections.

---

## Changes

### 1. Quick Add Property (`AddProperty.tsx`)

- Add neighborhood (שכונה) optional field
- Add two submit buttons: "שמירה מהירה" (→ properties list) and "שמור והמשך לעריכה" (→ edit page)
- Add animated success state with checkmark before redirect
- Larger touch targets (h-12 inputs on mobile)
- Better spacing and visual grouping
- Helper text under title: "תפסו עכשיו, תשלימו אחר כך"

### 2. Property Detail (`PropertyDetail.tsx` + sub-components)

**Header card upgrade:**
- Add data completion percent badge
- Add red flag count warning badge
- Add quick status selector dropdown directly in header
- Add next action display if set
- Show budget status badge alongside score

**Tab structure — add "פרטים" tab:**
- Add 8th tab "פרטים" that shows key property details in read-only grouped cards (location, specs, amenities, environment) with an "ערוך" link to the edit page
- Reorder tabs: סקירה | פרטים | פיננסי | ביקורים | שאלות | דגלים | דירוג | החלטה

**Overview tab upgrade (`PropertyOverviewTab.tsx`):**
- Add score explanation section: "למה הציון יצא כך" with short Hebrew text
- Show next action + due date prominently
- Show status + decision prominently
- Consolidate score + budget + strengths/weaknesses into a single smart summary card

**Financials tab upgrade (`PropertyFinancialsTab.tsx`):**
- Add budget status badge with color
- Add visual emphasis on true_monthly_cost (larger font, highlighted)
- Add a "tip" helper: "זו העלות החודשית האמיתית שלך"

**Questions tab (`PropertyQuestionsTab.tsx`):**
- Add stage progress indicators (e.g., "3/8 נענו")
- Improve follow-up note input visibility

**Decision tab (`PropertyDecisionTab.tsx`):**
- Add helper prompts: "מה עדיין חסר?", "מה הסיבה המרכזית?"
- Show scoring explanation in Hebrew prose, not just numbers

### 3. Visit Form (`VisitForm.tsx`)

**Structure into 6 collapsible sections:**
1. פרטי ביקור (date, time, type, impression, notes)
2. בדיקות מים ואינסטלציה (water pressure, toilet, hot water)
3. חלונות, בידוד ואוורור (windows, ventilation, insulation feel)
4. חשמל, מיזוג וקליטה (AC, cell reception)
5. רעש, רטיבות וסיכונים (noise, moisture, mamad, smoke detector)
6. המשך תהליך (photos, draft contract, summary notes)

**UX improvements:**
- Add visit_time field
- Add Collapsible sections (Accordion) — each section expandable/collapsible
- Sticky save button at bottom on mobile (fixed position)
- Moisture found → prominent red warning + notes field auto-opens
- Larger toggle touch targets
- Add a "suggest status change" toast after save: "רוצה לעדכן את הסטטוס ל'בבדיקה'?"

### 4. New Component: `PropertyBasicDetailsTab.tsx`

Read-only view of property details grouped into:
- מיקום (address, city, neighborhood, floor)
- מפרט (rooms, bedrooms, bathrooms, size, balcony)
- מאפיינים (mamad, elevator, parking, storage, AC, heating, etc.)
- סביבה (transport, parks, schools, noise)
- מצב (condition ratings, insulation, windows)

Each section is a Card with clean grid layout. "ערוך פרטים" button links to edit page.

---

## Files to Create
- `src/components/property/PropertyBasicDetailsTab.tsx`

## Files to Modify
- `src/pages/AddProperty.tsx` — 2-button flow, neighborhood, helper text, larger inputs
- `src/pages/PropertyDetail.tsx` — enhanced header, 8 tabs, badges
- `src/pages/VisitForm.tsx` — 6 accordion sections, time field, sticky save, status suggestion
- `src/components/property/PropertyOverviewTab.tsx` — smart summary card with scoring explanation
- `src/components/property/PropertyFinancialsTab.tsx` — budget badge, visual emphasis
- `src/components/property/PropertyDecisionTab.tsx` — helper prompts, prose explanation
- `src/components/property/PropertyQuestionsTab.tsx` — stage progress indicators

## No schema changes needed


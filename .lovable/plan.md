

# Apartment Features UX Upgrade

## Overview
Replace all Switch toggles with polished "יש / אין" segmented pill buttons, add new DB columns for balcony/elevator/AC details, and implement conditional sub-fields with smooth reveal.

## Database Migration
Add 5 new columns to `properties`:

```sql
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS has_balcony boolean,
  ADD COLUMN IF NOT EXISTS balcony_area_unknown boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS elevator_count integer,
  ADD COLUMN IF NOT EXISTS shabbat_elevator_count integer,
  ADD COLUMN IF NOT EXISTS ac_types text[],
  ADD COLUMN IF NOT EXISTS ac_other_text text;
```

## New Component — `src/components/ui/yes-no-selector.tsx`
A reusable RTL-friendly segmented pill control with three states: `true` (יש), `false` (אין), `null` (unset). Uses two side-by-side buttons. Selected state gets primary blue fill; unselected is muted outline. Compact, tappable, works in a label-control row layout.

```
┌──────────────────────────────────┐
│  ממ"ד            [  אין  ][ יש ]│
│  מעלית           [  אין  ][ יש ]│
│    ↳ כמה מעליות?       [__2__] │
│    ↳ מעליות שבת?       [__1__] │
└──────────────────────────────────┘
```

## Changes to `src/pages/PropertyEdit.tsx`

### A. Replace all Switch controls
Replace the 9 feature switches + 3 environment switches + 2 financial switches with `YesNoSelector`. Same data keys, same `set()` calls, just different UI component.

### B. Balcony conditional section
- Add `has_balcony` field using YesNoSelector
- When `יש`: show balcony_sqm input + "לא יודע" checkbox (sets `balcony_area_unknown`)
- When `אין`: hide sub-fields, on save clear balcony_sqm
- Keep `safe_balcony` as a separate YesNoSelector visible only when has_balcony=true

### C. Elevator conditional section
- `has_elevator` with YesNoSelector
- When `יש`: show `elevator_count` number input (min 1)
- When elevator_count >= 1: show `shabbat_elevator_count` input
- Validation: shabbat ≤ total (clamped on change)
- When `אין`: hide all sub-fields

### D. AC conditional section
- `has_ac` with YesNoSelector
- When `יש`: show multi-select chips for ac_types: מיני מרכזי, מזגן בסלון, מזגן בחדר הורים, מזגן בכל חדר שינה, מזגן בחדר נוסף / משרד, אחר
- When "אחר" selected: show text input for `ac_other_text`
- Keep existing `ac_count` input
- When `אין`: hide all sub-fields

### E. Visual grouping
- Wrap conditional sub-fields in a slightly indented container with a left border accent (right border in RTL)
- Add smooth height transitions via CSS

## Changes to `src/components/property/PropertyBasicDetailsTab.tsx`
Update the read-only detail view to display the new fields:
- Show balcony as יש/אין + size or "לא יודע"
- Show elevator count + shabbat elevator count
- Show AC types as comma-separated list

## Files to create
- `src/components/ui/yes-no-selector.tsx`

## Files to modify
- `src/pages/PropertyEdit.tsx` — main form changes
- `src/components/property/PropertyBasicDetailsTab.tsx` — display updates

## What stays unchanged
- All other pages, routing, auth, workspace logic
- Property creation (AddProperty.tsx) — only has basic fields
- Database RLS policies
- Scoring logic


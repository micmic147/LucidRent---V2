

# Address Autocomplete UX Polish + Free-Text Fallback

## Overview
Polish the existing city/street autocomplete components for a premium, cohesive feel and add a free-text fallback toggle for cases where the city/street isn't in the official list.

## 1. `src/components/address/CityAutocomplete.tsx` — Polish + Free-Text Fallback

**UX improvements:**
- Add `MapPin` icon inside the trigger button for visual identity
- Better styling: `border-input bg-background shadow-sm hover:bg-muted/50 transition-colors`
- Selected state: show city name in `text-foreground` (not muted)
- Add a "הזנה חופשית" link at the bottom of the dropdown — clicking it switches to a plain `<Input>` with `onChange(typed, null)` (null cityCode)
- When in free-text mode, show a small "חזרה לרשימה" link to switch back
- Loading state: show "טוען..." in CommandEmpty
- Empty state: "לא נמצאו יישובים תואמים" (improved Hebrew)
- Dropdown items: slightly taller (py-2.5), `cursor-pointer` for clarity

**Free-text mode:**
- State: `freeTextMode` boolean
- When active, render a standard `<Input>` with placeholder "הזינו שם עיר..." and a small toggle link
- `onChange(value, null)` — no code, just text

## 2. `src/components/address/StreetAutocomplete.tsx` — Polish + Free-Text Fallback

**Disabled state improvements:**
- Replace plain disabled `<Button>` with a styled div: `border border-dashed border-muted-foreground/30 bg-muted/30 rounded-lg h-12` with `MapPin` icon and the message "יש לבחור עיר קודם" in muted text
- This looks intentional and guided, not broken

**Active state improvements:**
- Match city autocomplete styling exactly
- Same "הזנה חופשית" fallback pattern for streets not in the list
- Empty state: "לא נמצאו רחובות תואמים בעיר שנבחרה"

## 3. `src/pages/AddProperty.tsx` — Address Section Polish

**Visual grouping:**
- Wrap the address fields (city, street, house number, neighborhood) in a subtle bordered section with a small header label "כתובת" using `<div className="border border-border/60 rounded-lg p-3 space-y-3">`
- This makes the address block feel like one coherent module

## 4. `src/pages/PropertyEdit.tsx` — Same Address Section Polish

- Same visual grouping around city/street/house number/neighborhood fields
- Same coherent address module feel

## Files Summary

### Modify
- `src/components/address/CityAutocomplete.tsx` — polish styling, add free-text toggle
- `src/components/address/StreetAutocomplete.tsx` — polish disabled/active states, add free-text toggle
- `src/pages/AddProperty.tsx` — address section visual grouping
- `src/pages/PropertyEdit.tsx` — address section visual grouping

### No database changes


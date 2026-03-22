

# Replace Switch/Toggle with Explicit Binary Controls

## Summary

The app already has a `YesNoSelector` component (used in PropertyFeaturesSection and CustomFieldsSection) that implements the exact segmented-pill pattern requested. The problem is that **6 other files** still use the raw `Switch` component for binary choices. This plan replaces all inappropriate Switch usages with `YesNoSelector` using contextually appropriate Hebrew labels.

## Files to Modify

### 1. `src/components/map/MapFilters.tsx`
Replace 4 `Switch` toggles with compact `YesNoSelector` instances using contextual labels. Each filter gets a tight inline layout with the label above and a small YesNoSelector (כן/לא) below, wrapped in a compact chip-like container.

### 2. `src/pages/VisitForm.tsx`
Replace `Switch` in the `CheckItem` component and the 3 standalone switches (moistureFound, photosTaken, draftContractRequested) with `YesNoSelector` using כן/לא labels. The CheckItem component's expand-on-yes behavior stays the same.

### 3. `src/components/property/PropertyRatingsTab.tsx`
Replace "הייתי חותם/ת היום?" `Switch` with `YesNoSelector` using כן/לא labels.

### 4. `src/pages/Settings.tsx`
Replace preference `Switch` toggles (mamad_required, parking_required, elevator_required, etc.) with `YesNoSelector` using כן/לא labels.

### 5. `src/pages/FieldSettings.tsx`
Replace `Switch` for is_required and is_comparable in the new-field dialog with `YesNoSelector` using חובה/לא חובה and כן/לא respectively. Better spacing and layout in the dialog.

### 6. `src/components/property/PropertyRedFlagsTab.tsx`
Replace `Switch` for is_resolved with `YesNoSelector` using טופל/לא labels.

## Component: No changes needed to `YesNoSelector`
The existing component already implements the correct pattern with clear selected/unselected states, RTL support, and contextual coloring (primary for yes, destructive tint for no).

## What stays as-is
- `PropertyFeaturesSection` — already uses `YesNoSelector`
- `CustomFieldsSection` — already uses `YesNoSelector`

## Files Summary

### Modify (6 files)
- `src/components/map/MapFilters.tsx` — Switch → YesNoSelector for 4 filters
- `src/pages/VisitForm.tsx` — Switch → YesNoSelector in CheckItem + 3 standalone
- `src/components/property/PropertyRatingsTab.tsx` — Switch → YesNoSelector for would_sign_today
- `src/pages/Settings.tsx` — Switch → YesNoSelector for preference toggles
- `src/pages/FieldSettings.tsx` — Switch → YesNoSelector in new-field dialog
- `src/components/property/PropertyRedFlagsTab.tsx` — Switch → YesNoSelector for is_resolved


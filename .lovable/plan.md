

# Plan: Property Form Builder Enhancement

## Current State

The project already has a solid foundation:
- `property_field_definitions` table with `is_visible`, `is_active`, `is_comparable`, `is_builtin`, `options_json`, etc.
- `property_field_values` table for storing custom field values
- `FieldSettings.tsx` — basic field management (add, delete, reorder, toggle visibility)
- `CustomFieldsSection.tsx` — renders custom fields in Property Edit form
- `CustomFieldsDisplay.tsx` — renders custom fields in Property Detail view
- `AddProperty.tsx` — fully hardcoded, no custom fields
- `Compare.tsx` — fully hardcoded, no custom fields

## What's Missing

1. **Schema columns**: No `show_in_add_form` or `show_in_detail` granular visibility — only a single `is_visible` toggle
2. **Add Property**: Custom fields not rendered at all
3. **Comparison**: Custom comparable fields not included
4. **Field Settings UI**: No granular visibility toggles per context (add form / detail / comparison)
5. **Edit field**: No way to edit an existing field's configuration after creation

## Changes

### A. Database Migration
Add three boolean columns to `property_field_definitions`:
```sql
ALTER TABLE property_field_definitions
  ADD COLUMN show_in_add_form boolean NOT NULL DEFAULT true,
  ADD COLUMN show_in_detail boolean NOT NULL DEFAULT true,
  ADD COLUMN show_in_comparison boolean NOT NULL DEFAULT false;

-- Backfill from existing flags
UPDATE property_field_definitions SET
  show_in_add_form = is_visible,
  show_in_detail = is_visible,
  show_in_comparison = is_comparable;
```

### B. `FieldSettings.tsx` — Enhanced Field Manager
- Add granular visibility toggles: three small chip/badge buttons per field for "טופס", "פירוט", "השוואה"
- Add an **edit dialog** for existing fields (change label, type, options, category, required)
- Protect built-in fields from deletion (already done) and type changes
- Add role check: only workspace owner can access this page

### C. `AddProperty.tsx` — Render Custom Fields
- Query `property_field_definitions` where `show_in_add_form = true` and `is_active = true`
- Render custom fields below the existing hardcoded fields using the same rendering logic from `CustomFieldsSection`
- After property creation, save custom field values via upsert to `property_field_values`

### D. `Compare.tsx` — Include Custom Comparable Fields
- Query `property_field_definitions` where `show_in_comparison = true` and `is_active = true`
- Query `property_field_values` for all selected property IDs
- Append a "שדות מותאמים" group to the comparison table with rows from the custom definitions

### E. `CustomFieldsDisplay.tsx` — Respect `show_in_detail`
- Filter fields by `show_in_detail = true` in addition to existing `is_active` and `is_visible` filters

### F. Minor: Update generated types usage
- Remove `as any` casts where the new columns are available in the generated types

## Files Changed

| File | Change |
|------|--------|
| Migration SQL | Add `show_in_add_form`, `show_in_detail`, `show_in_comparison` columns |
| `src/pages/FieldSettings.tsx` | Add granular toggles, edit dialog, owner check |
| `src/pages/AddProperty.tsx` | Render and save custom fields after property insert |
| `src/pages/Compare.tsx` | Add custom comparable fields group |
| `src/components/property/CustomFieldsDisplay.tsx` | Filter by `show_in_detail` |


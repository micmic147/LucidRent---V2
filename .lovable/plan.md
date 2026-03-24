

# Plan: Three Fixes — Source/Contact in Edit, Built-in Field Editing, Logout Button

## Issue 1: Source, URL, Contact Not Editable After Property Creation

The PropertyEdit page is missing fields for `source`, `source_url`, and contact info. These exist on the `properties` table but are only in AddProperty.

**Fix**: Add a "מקור ואיש קשר" card to `PropertyEdit.tsx` with:
- מקור (source) — dropdown: יד2, פייסבוק, מתווך, חברים, אחר
- קישור למודעה (source_url) — text input
- Contact association — show linked contact name/phone (read-only with link to contacts page), or allow linking a new contact

## Issue 2: Built-in Fields Not Editable in Field Settings

Currently the edit dialog for built-in fields blocks type changes (`disabled={isBuiltin}`) but also blocks options editing. The `renderFieldDialog` shows the options textarea only for select types, but built-in boolean/number fields can't have their options changed. The real issue: built-in fields like "חלונות כפולים" or "מזגן" should allow:
- Toggling visibility (already works via chips)
- Editing label
- Editing options (for select-type built-in fields like ac_types)

**Fix**: In `FieldSettings.tsx` `renderFieldDialog`, allow options editing for built-in fields that are select-type. The current code already allows label/category/required/visibility editing for built-in fields — just blocks type change. The options textarea already shows for select types. So the main gap is that built-in fields with type `multi_select` or `single_select` should show and allow editing of their options. This already works in the current code — the `disabled={isBuiltin}` only applies to the type selector. Let me verify by re-reading line 253:

```
<Select ... disabled={isBuiltin}>
```

This is correct — type is locked but options are editable. The visibility chips also work for all fields. So the user's complaint may be that built-in fields don't appear in the field definitions list at all (they're hardcoded in AddProperty, not in the `property_field_definitions` table).

**Root cause**: Built-in fields like "חלונות כפולים" and "מזגן" are hardcoded in `PropertyFeaturesSection.tsx` and `AddProperty.tsx`. They are NOT in the `property_field_definitions` table. The Field Settings page only shows rows from that table. So the user literally cannot manage these built-in fields.

**Fix**: Seed built-in field definitions into `property_field_definitions` for each workspace (via migration or on first load), then make AddProperty/PropertyEdit respect the `show_in_add_form` / `is_active` flags for those built-in fields. This is a larger change — but the simpler approach is: allow the Field Settings page to show a "seed built-in fields" action that populates the table with all hardcoded fields, making them manageable.

Actually the simpler practical fix: Add a migration that inserts built-in field definitions for all existing workspaces, marking them `is_builtin = true`. Then modify `PropertyFeaturesSection` to read from field definitions and respect visibility flags.

This is complex. For now, the most impactful approach:
1. Seed built-in fields into `property_field_definitions` for existing workspaces
2. Make `PropertyFeaturesSection` filter by `is_active` and `show_in_add_form` from the definitions

## Issue 3: Logout Button in Header

**Fix**: Add a `LogOut` icon button (red-tinted) next to the profile icon in `AppLayout.tsx` header. On click, call `supabase.auth.signOut()` and navigate to `/welcome`.

---

## Files Changed

| File | Change |
|------|--------|
| `src/pages/PropertyEdit.tsx` | Add source/source_url/contact section |
| `src/pages/FieldSettings.tsx` | Allow options editing for built-in select fields (already mostly works) |
| `src/components/property/PropertyFeaturesSection.tsx` | Respect field definitions visibility flags |
| `src/components/AppLayout.tsx` | Add red logout button in header |
| Migration SQL | Seed built-in field definitions for existing workspaces |

## Detailed Changes

### A. PropertyEdit — Add Source & Contact Card
Insert a new Card after "סטטוס והחלטה" with:
- `source` — Select with options: יד2, פייסבוק, מתווך, חברים, אחר
- `source_url` — Input (link)
- Read-only display of primary contact name/phone if linked

### B. Built-in Field Management
- Create a migration that inserts rows into `property_field_definitions` for each workspace, covering the main hardcoded fields (has_mamad, has_elevator, has_parking, has_ac, ac_types, double_glazed_windows, etc.) with `is_builtin = true`
- Modify `PropertyFeaturesSection` to query field definitions and hide fields where `show_in_add_form = false` or `is_active = false`
- This makes built-in fields manageable through the existing Field Settings UI

### C. Logout Button
Add `LogOut` icon from lucide-react in header, styled with red/destructive color. On click: sign out + navigate to `/welcome`.


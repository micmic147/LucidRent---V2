

# Plan: Fix Four Issues — Delete All Fields, Reorder Arrows, Conditional Sub-fields, Source Card Visibility

## Issues Found

### 1. Delete button missing on built-in fields
In `FieldSettings.tsx` line 362, delete button only renders for `!field.is_builtin`. User wants ALL fields deletable (or at least hideable/removable).

**Fix**: For built-in fields, instead of hard-deleting, set `is_active = false` (soft-delete). Show delete (trash) button on all fields. For built-in fields, the delete action deactivates instead of removing the row. Add a visual indicator or toast clarifying the field was hidden, not permanently deleted.

### 2. Reorder arrows not working
The `moveField` function (line 192-204) swaps `order_index` values between two fields. But the fields are grouped by category first (line 215-218), then sorted within each group. The `moveField` function sorts ALL fields by order_index and tries to swap — but the swap may cross category boundaries, and the UI renders by category. Also, the `as any` cast on update calls may cause issues.

**Fix**: Make `moveField` work within the same category group. Find the field's position among its category peers and swap with the adjacent peer in that category.

### 3. Conditional sub-fields in Add Property
The Add Property form renders custom fields (including built-in ones from `property_field_definitions`) but the built-in feature fields with conditional sub-fields (parking_type shows when has_parking=true, etc.) are NOT in AddProperty at all — they only appear in PropertyEdit via `PropertyFeaturesSection`. The custom fields in AddProperty render ALL fields flat without the conditional logic.

**Fix**: Add `PropertyFeaturesSection` to the AddProperty form (between the contact section and custom fields section). This component already handles the conditional sub-field logic and respects field definitions visibility. Need to create a local form state object and `set`/`numVal`/`boolVal` helpers for it, then include those values in the property insert.

### 4. Source & Contact card not visible in PropertyEdit
Looking at the code, the Source & Contact card IS in PropertyEdit (lines 194-233). The user says it's not appearing — likely a rendering issue or the card is there but doesn't show because of the screenshot context being from PropertyDetail, not PropertyEdit. Actually re-reading the user's message: "אני לא רואה שנוספה כרטיסיה חדשה" — they may be referring to the Add Property form, not Edit. The source fields already exist in AddProperty (lines 418-435). So this may already be working. Will verify the PropertyEdit code is correct and ensure the card renders.

## Files Changed

| File | Change |
|------|--------|
| `src/pages/FieldSettings.tsx` | Show delete/deactivate button on ALL fields; fix moveField to work within category |
| `src/pages/AddProperty.tsx` | Add `PropertyFeaturesSection` with feature form state; include feature values in property insert |

## Detailed Changes

### A. FieldSettings.tsx
- Remove the `if (field.is_builtin) return;` guard in `deleteField` — instead, for built-in fields, update `is_active = false`
- Show trash icon on ALL fields (remove the `!field.is_builtin &&` condition)
- Fix `moveField`: filter fields by the same category before finding swap target
- Add confirmation toast for built-in field deactivation

### B. AddProperty.tsx
- Import `PropertyFeaturesSection`
- Add feature-related state fields (`has_mamad`, `has_parking`, `has_ac`, etc.) as a `features` object
- Create `set`, `numVal`, `boolVal` helpers for the features state
- Render `PropertyFeaturesSection` in the form between contact and custom fields
- Include all feature values in the property insert call


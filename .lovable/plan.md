

# WhatsApp from Property Detail + Reminder from Checklist Items

## Feature 1: WhatsApp Template Menu in Property Detail Header

**Goal**: Add a WhatsApp quick-action button in the property detail header that sends templates to the property's primary contact.

**Approach**:
- In `PropertyDetail.tsx`, query `property_contacts` joined with `contacts` to get the primary contact's phone and name
- Import and render `WhatsAppTemplateMenu` in the action buttons row (next to "ערוך" and "הוסף ביקור"), passing the contact's phone, name, property address, and user display name
- Only show when a primary contact with a valid mobile number exists

**Modified file**: `src/pages/PropertyDetail.tsx`
- Add query for primary contact: `property_contacts` where `property_id = id` and `is_primary = true`, joined with `contacts` to get `phone` and `full_name`
- Import `WhatsAppTemplateMenu`
- Render it in the buttons row with appropriate props

## Feature 2: Create Reminder from Incomplete Checklist Item

**Goal**: Each incomplete before-signing checklist item gets a small "צור תזכורת" button that creates a follow-up reminder for that item.

**Approach**:
- In `PropertyBeforeSigningTab.tsx`, add a `Bell` icon button on incomplete items
- Clicking it inserts a `property_follow_ups` row with `title_he` = item title, `reminder_type` = "תזכורת לפני חתימה", `due_date` = 3 days from now, `priority` = "גבוהה" for required items / "בינונית" for optional
- Show a toast confirmation
- Log a timeline event

**Modified file**: `src/components/property/PropertyBeforeSigningTab.tsx`
- Add `Bell` icon import
- Add `createReminder(item)` function
- Render bell button next to each incomplete item

## Files Summary

### Modify
- `src/pages/PropertyDetail.tsx` — add primary contact query + WhatsApp template menu in header
- `src/components/property/PropertyBeforeSigningTab.tsx` — add "create reminder" action per checklist item

### No database changes needed


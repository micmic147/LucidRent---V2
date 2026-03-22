

# WhatsApp Templates + Before-Signing Checklist

## Database Migration

**New table: `property_before_signing_items`**
```sql
CREATE TABLE public.property_before_signing_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  property_id uuid NOT NULL,
  item_key text NOT NULL,
  item_title_he text NOT NULL,
  item_description_he text,
  is_required boolean NOT NULL DEFAULT true,
  is_completed boolean NOT NULL DEFAULT false,
  completed_by_user_id uuid,
  completed_at timestamptz,
  notes text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(property_id, item_key)
);
-- RLS: workspace members full CRUD
-- Index on property_id
-- updated_at trigger
```

No changes needed for WhatsApp templates — those are client-side constants.

## New Files

### 1. `src/lib/whatsappTemplates.ts`
Client-side template definitions and helper functions:
- Array of template objects: `{ id, label_he, buildMessage(context) }`
- Context type: `{ contactName?, propertyAddress?, userName? }`
- 7 templates: תיאום ביקור, פרטים נוספים, עלויות, טיוטת חוזה, מעקב, דחייה, זמינות
- Reuse `normalizePhoneForWhatsApp` and `isLikelyMobile` from Contacts (extract to shared util)
- `buildWhatsAppUrl(phone, message)` helper

### 2. `src/components/property/WhatsAppTemplateMenu.tsx`
A dropdown/popover component:
- Takes `phone`, `contactName?`, `propertyAddress?`, `userName?`
- Shows WhatsApp icon button that opens a popover with template list
- Clicking a template opens `wa.me` with prefilled text
- Optional: preview the message before opening
- Hides entirely if phone is missing/invalid

### 3. `src/components/property/PropertyBeforeSigningTab.tsx`
New tab component for property detail:
- On first load for a property, seed default checklist items (14 items) via upsert
- Show progress: "X מתוך Y הושלמו"
- Checkbox list with optional notes per item
- Toggle completion state with optimistic UI
- Log timeline events on completion if `logPropertyEvent` is available

## Modified Files

### `src/pages/Contacts.tsx`
- Extract `normalizePhoneForWhatsApp`, `isLikelyMobile`, `WhatsAppIcon` to `src/lib/whatsappTemplates.ts`
- Import them back
- Add `WhatsAppTemplateMenu` next to the existing WhatsApp icon on each contact card

### `src/pages/PropertyDetail.tsx`
- Import `PropertyBeforeSigningTab`
- Add "לפני חתימה" tab (new tab trigger + content)
- Adjust grid: 12 tabs on desktop (grid-cols-6 x 2 rows), 3 mobile tab rows

### `src/pages/Dashboard.tsx`
- Add a widget for properties close to signing (status "במשא ומתן" or is_top_candidate) with incomplete signing checklist items
- Query `property_before_signing_items` where `is_completed = false` for relevant properties

## Template Content (Hebrew)

1. **תיאום ביקור**: "שלום {name}, ראיתי את הדירה ב{address} ואשמח לתאם ביקור. מתי נוח?"
2. **פרטים נוספים**: "שלום {name}, אשמח לפרטים נוספים על הדירה ב{address} — גודל, מצב, תאריך כניסה."
3. **עלויות נלוות**: "שלום {name}, אשמח לדעת מה גובה ועד הבית, ארנונה ועלויות נוספות בדירה ב{address}."
4. **טיוטת חוזה**: "שלום {name}, אנחנו מעוניינים בדירה ב{address}. האם אפשר לקבל טיוטת חוזה?"
5. **מעקב**: "שלום {name}, רציתי לעקוב בנוגע לדירה ב{address}. האם יש עדכונים?"
6. **דחייה**: "שלום {name}, תודה על ההיכרות. החלטנו לא להתקדם עם הדירה ב{address}. בהצלחה!"
7. **זמינות**: "שלום, האם הדירה ב{address} עדיין פנויה?"

## Files Summary

### Create
- `src/lib/whatsappTemplates.ts`
- `src/components/property/WhatsAppTemplateMenu.tsx`
- `src/components/property/PropertyBeforeSigningTab.tsx`

### Modify
- `src/pages/Contacts.tsx` — use shared WhatsApp utils, add template menu
- `src/pages/PropertyDetail.tsx` — add "לפני חתימה" tab
- `src/pages/Dashboard.tsx` — add signing readiness widget

### Database
- Migration: create `property_before_signing_items` with RLS + trigger


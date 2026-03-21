

# Custom Property Fields + Media Upload

This is a large feature with two major systems. Here's the implementation plan.

## System 1: Custom Property Fields

### Database Schema

**New table: `property_field_definitions`**
```sql
CREATE TABLE public.property_field_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  label_he text NOT NULL,
  key_name text NOT NULL,
  field_type text NOT NULL DEFAULT 'text', -- boolean, number, short_text, long_text, single_select, multi_select, date
  category text NOT NULL DEFAULT 'כללי',
  is_required boolean NOT NULL DEFAULT false,
  is_visible boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  is_comparable boolean NOT NULL DEFAULT false,
  is_filterable boolean NOT NULL DEFAULT false,
  affects_scoring boolean NOT NULL DEFAULT false,
  order_index integer NOT NULL DEFAULT 0,
  options_json jsonb, -- for select types: [{"value":"...", "label_he":"..."}]
  is_builtin boolean NOT NULL DEFAULT false, -- protect system fields
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, key_name)
);
-- RLS: workspace members can CRUD
```

**New table: `property_field_values`**
```sql
CREATE TABLE public.property_field_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  field_definition_id uuid NOT NULL REFERENCES property_field_definitions(id) ON DELETE CASCADE,
  value_text text,
  value_number numeric,
  value_boolean boolean,
  value_date date,
  value_json jsonb, -- for multi_select
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(property_id, field_definition_id)
);
-- RLS: via property workspace membership
```

### New Files

1. **`src/pages/FieldSettings.tsx`** — Full field management UI
   - List all field definitions (built-in + custom) grouped by category
   - Drag-reorder (or order arrows)
   - Toggle visibility, required, comparable, filterable
   - Add new custom field dialog with: label_he, key_name (auto-generated from label), field_type, category, options for select types
   - Built-in fields show lock icon, cannot be deleted but can be hidden
   - Route: `/settings/fields`

2. **`src/components/property/CustomFieldsSection.tsx`** — Renders custom fields in property edit form
   - Fetches active visible field definitions for workspace
   - Renders appropriate input for each field_type (YesNoSelector for boolean, Input for number/text, Select for single_select, chips for multi_select, date input)
   - Reads/writes to `property_field_values`
   - Grouped by category

3. **`src/components/property/CustomFieldsDisplay.tsx`** — Read-only display for property detail
   - Shows custom field values in the detail tab

### Modified Files

- **`src/App.tsx`** — Add route `/settings/fields` → `FieldSettings`
- **`src/pages/Settings.tsx`** — Add link/button to "ניהול שדות נכס" that navigates to `/settings/fields`
- **`src/pages/PropertyEdit.tsx`** — Add `<CustomFieldsSection>` after the built-in features section
- **`src/components/property/PropertyBasicDetailsTab.tsx`** — Add `<CustomFieldsDisplay>` at bottom
- **`src/pages/Compare.tsx`** — Fetch comparable custom fields and append rows to the comparison table

### Built-in vs Custom Fields
- Built-in fields (address, city, rooms, rent, status, etc.) remain as native columns on `properties` table — no migration needed
- On first workspace load of field settings, seed `property_field_definitions` with `is_builtin=true` entries for the major built-in fields so users can toggle visibility/order
- Custom fields use the `property_field_values` EAV pattern
- Deletion of built-in fields is blocked; only visibility/order can change

## System 2: Media Upload

### Database + Storage

**Storage bucket: `property-media`** (public)

**New table: `property_media`**
```sql
CREATE TABLE public.property_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  property_id uuid NOT NULL,
  visit_id uuid, -- null = property-level, set = visit-level
  uploaded_by uuid,
  file_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  file_size integer,
  is_cover boolean NOT NULL DEFAULT false,
  caption text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- RLS: workspace members
```

### New Files

1. **`src/components/property/PropertyMediaGallery.tsx`** — Full gallery component
   - Grid of thumbnails (images) + video cards
   - Upload button (file input, accepts image/* and video/*)
   - Uploads to `property-media/{workspace_id}/{property_id}/{filename}`
   - Click thumbnail → lightbox/preview dialog
   - Star icon to set as cover image
   - Delete button with confirmation
   - Optional caption editing
   - Responsive grid (2 cols mobile, 4 cols desktop)

2. **`src/components/property/MediaUploadButton.tsx`** — Reusable upload trigger
   - Handles file selection, upload progress, error handling

### Modified Files

- **`src/pages/PropertyDetail.tsx`** — Add a "תמונות" (Photos) tab to the tabs, rendering `PropertyMediaGallery`
- **`src/pages/VisitForm.tsx`** — Optionally allow attaching visit-level media

### Media UX
- Thumbnail grid with hover overlay for actions
- Cover image badge on the designated cover photo
- Upload shows progress indicator
- Videos display with a play icon overlay, use native `<video>` tag
- Hebrew labels throughout
- Delete confirmation dialog

## Route Changes

```
/settings/fields → FieldSettings (new)
```

## Files Summary

### Create
- `src/pages/FieldSettings.tsx`
- `src/components/property/CustomFieldsSection.tsx`
- `src/components/property/CustomFieldsDisplay.tsx`
- `src/components/property/PropertyMediaGallery.tsx`
- `src/components/property/MediaUploadButton.tsx`

### Modify
- `src/App.tsx` — add route
- `src/pages/Settings.tsx` — add navigation link
- `src/pages/PropertyEdit.tsx` — add custom fields section
- `src/pages/PropertyDetail.tsx` — add media tab + custom fields display
- `src/components/property/PropertyBasicDetailsTab.tsx` — add custom fields display
- `src/pages/Compare.tsx` — add comparable custom field rows

### Database
- Migration: create `property_field_definitions`, `property_field_values`, `property_media` tables with RLS
- Migration: create `property-media` storage bucket with public access policy

## What stays unchanged
- All existing property columns and built-in form logic
- Auth, workspace, scoring, visits, contacts, red flags
- Existing routes and navigation structure
- AddProperty quick-add form (keeps simple; custom fields appear in full edit only)


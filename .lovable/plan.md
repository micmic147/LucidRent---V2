

# Activity Timeline, Follow-up Reminders, and Shortlist/Favorites

## Database Migration

### New tables

**`property_activity_events`** — Timeline events
```sql
CREATE TABLE public.property_activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  property_id uuid NOT NULL,
  actor_user_id uuid,
  event_type text NOT NULL,
  event_title_he text NOT NULL,
  event_description_he text,
  metadata_json jsonb,
  event_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
-- RLS: workspace members can SELECT/INSERT
```

**`property_follow_ups`** — Reminders/tasks
```sql
CREATE TABLE public.property_follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  property_id uuid NOT NULL,
  created_by_user_id uuid,
  assigned_to_user_id uuid,
  title_he text NOT NULL,
  description_he text,
  reminder_type text NOT NULL DEFAULT 'אחר',
  due_date date,
  status text NOT NULL DEFAULT 'pending',
  priority text NOT NULL DEFAULT 'בינונית',
  completed_at timestamptz,
  snoozed_until date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
-- RLS: workspace members full CRUD
```

### New columns on `properties`
```sql
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS is_favorite boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_shortlisted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_top_candidate boolean NOT NULL DEFAULT false;
```

## New Components

### 1. `src/components/property/PropertyTimelineTab.tsx`
- Fetches `property_activity_events` for the property, ordered by `event_at DESC`
- Groups by date (היום / אתמול / date)
- Each event: icon by type, title, description, timestamp, actor name
- Icons: `Plus` for created, `RefreshCw` for updated, `Flag` for red flags, `Calendar` for visits, `Star` for favorites, `Bell` for reminders, `HelpCircle` for questions

### 2. `src/components/property/PropertyFollowUpsTab.tsx`
- Lists follow-ups for the property
- "הוסף תזכורת" button → inline form or dialog with: title, type (dropdown), due_date, priority, description
- Each follow-up card: title, due date, priority badge, status
- Actions: complete (✓), snooze (+3 days), delete
- Completing/creating logs a timeline event

### 3. `src/lib/activityLog.ts`
- Helper function `logPropertyEvent(workspaceId, propertyId, eventType, titleHe, descriptionHe?, actorUserId?)` 
- Used across the app to log events consistently

## Modified Files

### `src/pages/PropertyDetail.tsx`
- Add two new tabs: "ציר זמן" (timeline) and "מעקבים" (follow-ups)
- Add favorite/shortlist/top-candidate toggle buttons in the header (star icon, bookmark icon, trophy icon)
- Toggling these updates the property and logs a timeline event
- Tab layout: add 2 more tabs to the grid (adjust from 9 to 11 on desktop, split rows on mobile)

### `src/pages/Properties.tsx`
- Add favorite/shortlist/top-candidate filter options in the status dropdown or as chip filters
- Show star/bookmark/trophy icons on property cards when set
- Dashboard query: include new columns `is_favorite, is_shortlisted, is_top_candidate`

### `src/pages/Dashboard.tsx`
- Add query for `property_follow_ups` (pending, due soon)
- Add "תזכורות פתוחות" section showing upcoming/overdue follow-ups
- Update "מועמדים מובילים" to use `is_top_candidate` instead of score-based
- Add "מועדפות" section for favorited properties
- Show overdue count in summary strip

### `src/pages/AddProperty.tsx`
- After successful property creation, call `logPropertyEvent` with `property_created`

### `src/pages/PropertyEdit.tsx`
- After successful save, call `logPropertyEvent` with `property_updated` (and `property_status_changed` / `property_decision_changed` if those changed)

## Activity Logging Integration Points

Log events from these existing flows (by adding `logPropertyEvent` calls):
- `AddProperty.tsx` → `property_created`
- `PropertyEdit.tsx` → `property_updated`, `property_status_changed`, `property_decision_changed`
- `PropertyDetail.tsx` → `property_favorited`, `property_shortlisted`, `property_top_candidate_marked`
- `PropertyFollowUpsTab.tsx` → `reminder_created`, `reminder_completed`
- `PropertyVisitsTab.tsx` / `VisitForm.tsx` → `visit_added`
- `PropertyRedFlagsTab.tsx` → `red_flag_added`, `red_flag_resolved`

## Files Summary

### Create
- `src/lib/activityLog.ts`
- `src/components/property/PropertyTimelineTab.tsx`
- `src/components/property/PropertyFollowUpsTab.tsx`

### Modify
- `src/pages/PropertyDetail.tsx` — new tabs + favorite/shortlist/top toggles in header
- `src/pages/Properties.tsx` — filter chips + priority icons on cards
- `src/pages/Dashboard.tsx` — follow-ups section + favorites/top-candidates sections
- `src/pages/AddProperty.tsx` — log `property_created`
- `src/pages/PropertyEdit.tsx` — log `property_updated`
- `src/pages/VisitForm.tsx` — log `visit_added`

### Database
- Migration: create `property_activity_events`, `property_follow_ups` tables with RLS
- Migration: add `is_favorite`, `is_shortlisted`, `is_top_candidate` to properties

## What stays unchanged
- Auth, workspace, scoring, contacts, media, custom fields, map, comparison
- All existing routes and navigation
- Footer, existing property form fields


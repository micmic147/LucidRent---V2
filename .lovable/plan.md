

# Plan: 6 Feature Enhancements for LucidRent

## Overview

Six features to add: (1) favorite star toggle on property cards, (2) quick notes from property list, (3) smart filtering with price range & rooms, (4) follow-up reminders on dashboard, (5) export to Excel/PDF, (6) cover image thumbnail on property cards.

---

## Feature 1: Favorite Star Toggle on Property Cards

**What exists**: `is_favorite` column already exists on `properties`. PropertyDetail already has a working `togglePriority` function. Properties page already shows the star icon (read-only) and has a favorites filter.

**Change**: Add a clickable star button on each property card in `Properties.tsx`. On click (with `e.stopPropagation()` to prevent navigation), toggle `is_favorite` via supabase update and invalidate the query.

| File | Change |
|------|--------|
| `src/pages/Properties.tsx` | Add star toggle button on each card header, with stopPropagation |

---

## Feature 2: Quick Notes from Property List

**What exists**: `properties.notes` column (summary_notes) exists. No inline note editing from the list.

**Change**: Add a small "note" icon button on each property card. Clicking it opens a Popover with a Textarea pre-filled with `summary_notes`. Save on blur or button click. Use `e.stopPropagation()` to prevent card navigation.

| File | Change |
|------|--------|
| `src/pages/Properties.tsx` | Add note icon + Popover with Textarea per card |

---

## Feature 3: Smart Filtering (Price Range, Rooms, City)

**What exists**: Text search, status filter, priority filter, sort — all working. No price range or rooms filter.

**Change**: Add a collapsible "סינון מתקדם" section below the existing filters with:
- City dropdown (extracted from properties data)
- Min/max rent inputs (number)
- Rooms selector (1-6+)

All client-side filtering on the already-loaded properties array.

| File | Change |
|------|--------|
| `src/pages/Properties.tsx` | Add advanced filter UI + filtering logic |

---

## Feature 4: Follow-up Reminders on Dashboard

**What exists**: `property_follow_ups` table with `due_date`, `status`. Dashboard already shows "תזכורות פתוחות" section with overdue follow-ups. PropertyFollowUpsTab already manages follow-ups per property.

**This feature is essentially already implemented.** The dashboard shows open follow-ups with due dates and overdue indicators. The only enhancement: add a count badge on the summary strip for upcoming (due within 7 days) reminders, and highlight overdue ones more prominently.

**Change**: Minor — already mostly working. Add a "due today" visual indicator and make the reminders section always visible (even when empty, show "אין תזכורות פתוחות").

| File | Change |
|------|--------|
| `src/pages/Dashboard.tsx` | Minor: always show reminders section, add "due today" styling |

---

## Feature 5: Export to Excel/PDF

**Change**: Add an export button on the Properties page that exports the current filtered list to Excel (XLSX). Use a client-side library (`xlsx` / SheetJS) already available or add it. Export columns: title, address, city, status, monthly_rent, rooms, size_sqm, score, budget status, notes.

Also add export from Compare page.

| File | Change |
|------|--------|
| `src/pages/Properties.tsx` | Add export button, generate XLSX from filtered data |
| `src/pages/Compare.tsx` | Add export button for comparison table |
| `package.json` | Add `xlsx` dependency |

---

## Feature 6: Cover Image Thumbnail on Property Cards

**What exists**: `property_media` table with `is_cover` flag. PropertyMediaGallery handles cover image setting. Storage bucket `property-media` (private, requires signed URLs).

**Change**: 
- In the Properties page query, also fetch the cover media item for each property (join or separate query)
- Display the cover image as a small thumbnail in the card header area (behind the gradient, or as a small square in the content area)
- Use signed URLs (batch fetch for all cover images)

| File | Change |
|------|--------|
| `src/pages/Properties.tsx` | Fetch cover media + signed URLs, render thumbnail on cards |

---

## Summary of All Files Changed

| File | Features |
|------|----------|
| `src/pages/Properties.tsx` | 1, 2, 3, 5, 6 |
| `src/pages/Dashboard.tsx` | 4 |
| `src/pages/Compare.tsx` | 5 |
| `package.json` | 5 (xlsx dependency) |

No database migrations needed — all required columns and tables already exist.

## Technical Notes

- **No new tables or columns** — everything uses existing schema
- **All filtering is client-side** since the full property list is already loaded
- **Cover image** requires a secondary query to `property_media` filtered by `is_cover = true`, then batch signed URL generation
- **Excel export** uses SheetJS (`xlsx`) library for client-side XLSX generation with Hebrew column headers
- **Quick notes** uses the existing `summary_notes` column on `properties`


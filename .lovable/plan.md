

# Root Cause Found: Property Insert Fails Due to Status Check Constraint

## The Problem
The `properties` table has a **CHECK constraint** (`properties_status_check`) that only allows these English values for `status`:
```
'new', 'visited', 'applied', 'rejected', 'accepted'
```

But `AddProperty.tsx` line 79 inserts `status: "חדש"` (Hebrew), which **always violates** this constraint. Every property insert fails.

Additionally, there are **duplicate triggers** (`on_property_created` and `trg_auto_create_property_questions`) that both call `auto_create_property_questions`, causing duplicate question rows. This should be cleaned up.

## Fix

### 1. `src/pages/AddProperty.tsx`
Change line 79 from `status: "חדש"` to `status: "new"`.

### 2. Database migration
Drop the duplicate trigger `trg_auto_create_property_questions` (keep `on_property_created`).

### 3. Audit other files
Check all property status references across the codebase to ensure they use the English enum values consistently, and map to Hebrew only in the UI display layer.

## Files to modify
- `src/pages/AddProperty.tsx` — fix status value
- Migration — drop duplicate trigger
- Any other files that write Hebrew status values to the DB




# Plan: Fix 4 Issues — Export Button, Quick Notes, Cover Images, Partner Management

## Issue 1: Export to Excel button not visible

**Root cause**: The export button IS in Properties.tsx (line 187-189) with `<Download>` icon. It exists but may be hard to notice — it's a small outline button with just an icon. For PropertyDetail page, there is NO export button at all.

**Fix**:
- In `Properties.tsx`: Add "ייצוא" text label next to the Download icon so it's more visible
- In `PropertyDetail.tsx`: Add an export button in the header actions area (next to "ערוך" and "הוסף ביקור") that exports the single property's data to Excel

## Issue 2: Quick notes not working properly

**Root cause**: The quick notes Popover IS implemented in the PropertyCard component (lines 382-423). Looking at the code, it appears functional. The issue may be that the Popover's click events are being swallowed by the Card's `onClick={onNavigate}`. The `e.stopPropagation()` is on the PopoverTrigger button and PopoverContent, but the Popover `onOpenChange` might also trigger navigation. Will ensure all click handlers properly stop propagation and the Popover opens/closes correctly.

**Fix**: Verify and fix event propagation in the quick notes Popover. Ensure the PopoverTrigger button correctly prevents card navigation when clicked.

## Issue 3: Cover image not displayed properly

**Root cause**: The cover image fetch and signed URL generation code exists (lines 77-105). The image renders as a background behind the gradient with `opacity-30` (line 354). Issues could be:
1. The `property_media` query might not find cover images if `is_cover` was never set
2. The signed URL generation uses `item.path` from the response, but Supabase returns `signedUrl` with the path — need to verify the mapping uses the correct key
3. The image opacity is very low (30%) making it nearly invisible

**Fix**:
- Increase cover image visibility — use higher opacity or show as a distinct thumbnail
- Fix the signed URL mapping to ensure correct property-to-URL association
- Add a fallback placeholder when no cover image exists

## Issue 4: Partner management — rename, re-invite after removal

**Root cause**: 
- **Rename**: No edit functionality exists for member nickname/display name in Settings.tsx
- **Re-invite after removal**: The `UNIQUE(workspace_id, user_id)` constraint prevents re-inserting a deleted member. However, since the row is deleted, the constraint shouldn't block. The REAL issue is in `invite-partner/index.ts` lines 119-139: it checks if a member with that `user_id` already exists and blocks with "already a member" error. But if the member was deleted, `maybeSingle()` should return null. The actual problem: when a member is removed from `workspace_members`, their `profiles.workspace_id` still points to this workspace. So when re-inviting, the user lookup finds them, finds no membership row (good), but then tries to insert and it works — UNLESS something else blocks. Let me re-read... Actually, the flow should work. The issue might be that after deletion, the profile's `workspace_id` is still set, so the user is effectively still "in" the workspace from the profile side.

**Fix**:
- Add an inline edit button for member nickname/display name with a small edit dialog
- In `handleRemoveMember`, also clear the removed member's `profiles.workspace_id` (set to null) — this requires an edge function since RLS won't allow updating another user's profile
- Alternatively, update `invite-partner` to handle re-invitation by checking and clearing stale state

---

## Files Changed

| File | Change |
|------|--------|
| `src/pages/Properties.tsx` | Make export button more visible with text label; improve cover image display |
| `src/pages/PropertyDetail.tsx` | Add single-property export button |
| `src/pages/Settings.tsx` | Add member nickname edit functionality; improve remove + re-invite flow |
| `supabase/functions/invite-partner/index.ts` | Allow re-invitation of previously removed members |

## Detailed Changes

### A. Properties.tsx — Export button visibility + Cover images
- Add "ייצוא" text to the export button
- Change cover image rendering: show as a visible thumbnail strip at the top of the card with moderate opacity (60-70%), or as a small square thumbnail in the content area
- Verify signed URL mapping uses the correct index/path correlation

### B. PropertyDetail.tsx — Single property export
- Import `xlsx` and `Download` icon
- Add an export button in the actions row that generates an Excel file with the current property's full data (all fields: basic info, financials, ratings, notes, etc.)

### C. Settings.tsx — Partner management improvements
- Add an edit (pencil) icon next to each member's name
- On click, show a small inline input or Dialog to update the member's `invited_nickname` via supabase update on `workspace_members`
- When removing a member, also invoke an edge function or direct update to reset their profile's `workspace_id`

### D. invite-partner/index.ts — Re-invite support
- When checking for existing members (lines 119-139), if a member was previously removed (row doesn't exist), allow re-invitation
- The current code already handles this correctly for deleted rows. The real fix: when removing a member in Settings.tsx, ensure the `workspace_members` row is fully deleted AND the profile's workspace_id is cleared, so the user can be cleanly re-invited later
- Add handling in the edge function: if a user exists and has no membership row but their profile still points to this workspace, clean up and proceed with the invite


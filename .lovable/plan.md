

# Add Loading Skeletons to Dashboard & Properties + End-to-End Testing

## Changes

### 1. Dashboard Loading Skeleton — `src/pages/Dashboard.tsx`
- Destructure `isLoading` from the properties query
- When `isLoading` is true, render a skeleton layout that mirrors the dashboard structure:
  - Skeleton header bar (greeting + button)
  - 6 skeleton stat cards in a grid (matching the summary strip)
  - 3 skeleton property cards (matching top candidates)
- Use the existing `Skeleton` component from `src/components/ui/skeleton.tsx`

### 2. Properties Loading Skeleton — `src/pages/Properties.tsx`
- Replace the plain `"טוען..."` text (line 109) with skeleton cards:
  - 4 skeleton property cards matching the property card layout (title line, address line, badges)
- Keep the filters visible above the skeletons (they're already rendered before the loading check)

### 3. End-to-End Verification
After implementing skeletons, test the full flow:
- Sign up with a new user
- Verify workspace is created
- Add a property
- Check Settings page loads
- Navigate between screens

## Files to Modify
- `src/pages/Dashboard.tsx` — add isLoading destructuring + skeleton UI
- `src/pages/Properties.tsx` — replace line 109 text with skeleton cards


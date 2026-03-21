

# Fix: "נא למלא את כל שדות החובה" Error on Add Property

## Root Cause

The `AddProperty` component uses `useWorkspace()` which fetches the workspace ID asynchronously. But the component:

1. **Never waits for workspace loading to complete** — it destructures only `{ workspaceId }` and ignores the `loading` flag from `useWorkspace`
2. **Shadows the `loading` variable** with its own `const [loading, setLoading] = useState(false)` on line 40, so even if it tried to use the workspace loading state, it couldn't
3. When the user fills in all fields and hits save, `workspaceId` is still `null` because the async fetch hasn't resolved yet (or resolved but the component didn't re-check), triggering the generic "נא למלא את כל שדות החובה" error

The validation lumps all checks into one condition, so the user has no idea that the *real* problem is the workspace context — not the form fields.

## Fix

### In `src/pages/AddProperty.tsx`:

1. **Rename the local `loading` state** to `saving` to avoid shadowing `useWorkspace().loading`
2. **Destructure `loading` from `useWorkspace()`** as `workspaceLoading`
3. **Show a loading spinner** while workspace is loading — don't let the user interact with the form until workspace is resolved
4. **Improve validation** — provide specific error messages for each missing field instead of one generic message, and separate the workspace/user check from field validation
5. **Disable the save buttons** while workspace is still loading

### Changes summary:
- `const [loading, setLoading]` → `const [saving, setSaving]`
- `const { workspaceId } = useWorkspace()` → `const { workspaceId, loading: workspaceLoading } = useWorkspace()`
- Add early return with spinner if `workspaceLoading`
- Split validation: if `!workspaceId || !user` → show system error; if fields missing → show specific field error
- Update all `loading` references in buttons to `saving`

## Files to Modify
- `src/pages/AddProperty.tsx` — fix workspace loading handling and validation


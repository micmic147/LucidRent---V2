

# Fix: Add Missing Rooms Field to AddProperty Form

## Problem
The "מספר חדרים" (rooms) input is missing from the AddProperty form UI. The state variable, validation, and DB insert all reference `rooms`, but no input field exists in the template — so users can never set it, and validation always blocks submission.

## Fix

### Modify: `src/pages/AddProperty.tsx`

Add a rooms field between the address module and the rent field. Use a `Select` dropdown (matching the existing pattern) with options 1–7+.

Insert a new section after line 204 (closing `</div>` of address module) and before line 206 (Cost section):

```tsx
{/* Rooms */}
<div className="space-y-1.5">
  <Label className="text-sm">מספר חדרים *</Label>
  <Select value={rooms} onValueChange={setRooms}>
    <SelectTrigger className="h-12"><SelectValue placeholder="בחרו מספר חדרים" /></SelectTrigger>
    <SelectContent>
      {[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7].map(n => (
        <SelectItem key={n} value={String(n)}>{n}</SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

This uses the same `Select` component already imported. Half-room values (1.5, 2.5, etc.) are standard in Israeli real estate listings.

No other files need changes — validation, state, and DB insert already handle `rooms` correctly.


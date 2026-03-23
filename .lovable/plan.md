

# Plan: Merge WhatsApp Icons + Add Dark Mode Toggle

## Two Changes

### A. Merge duplicate WhatsApp icons into one unified menu

**Current state**: In `Contacts.tsx` (line 136-147), there are two separate WhatsApp elements per contact:
1. A plain `<a>` link with WhatsAppIcon that opens an empty chat
2. A `WhatsAppTemplateMenu` popover with template options

**Fix**: Update `WhatsAppTemplateMenu` to include a "הודעה ריקה" (empty message) option at the top of the template list. Then in `Contacts.tsx`, remove the standalone WhatsApp `<a>` link and keep only the single `WhatsAppTemplateMenu`. Same fix in `PropertyDetail.tsx` if applicable.

### B. Dark mode toggle in header

**Current state**: Only light theme CSS variables defined in `index.css`. Tailwind config has `darkMode: ["class"]` already set. No dark theme variables or toggle exist.

**Fix**:
1. Add `.dark` CSS variables to `index.css` with appropriate dark palette (dark backgrounds, lighter text, adjusted card/border/muted colors — keeping the green primary intact)
2. Create a small `useTheme` hook that reads/writes `localStorage` and toggles the `dark` class on `<html>`
3. Add a Sun/Moon toggle button in `AppLayout.tsx` header, next to the profile icon

| File | Change |
|------|--------|
| `src/components/property/WhatsAppTemplateMenu.tsx` | Add "הודעה ריקה" option that opens empty WhatsApp chat |
| `src/pages/Contacts.tsx` | Remove standalone WhatsApp `<a>`, keep only `WhatsAppTemplateMenu` |
| `src/index.css` | Add `.dark` theme variables |
| `src/hooks/useTheme.ts` | New: theme toggle hook with localStorage persistence |
| `src/components/AppLayout.tsx` | Add dark mode toggle button in header |


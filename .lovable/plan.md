

# WhatsApp Actions, Footer, and Interaction Audit

## 1. WhatsApp in Contacts

**File: `src/pages/Contacts.tsx`**

Add a WhatsApp icon button next to phone numbers in contact cards. Create a helper function to normalize Israeli phone numbers (strip dashes/spaces, convert `05x` → `97205x` prefix) and build a `https://wa.me/{normalized}` link.

- Show WhatsApp icon only when `contact.phone` exists and looks like a valid mobile number
- Use a green-tinted WhatsApp SVG icon (since lucide-react doesn't have one, use a simple inline SVG or the `MessageCircle` icon with green styling)
- Wrap in `<a href="https://wa.me/..." target="_blank" rel="noopener">` 
- Also add a `tel:` link on the Phone icon for direct calling

**Phone normalization logic:**
```
"052-290-5397" → "972522905397"
"0522905397" → "972522905397"  
"+972522905397" → "972522905397"
```

## 2. Global Footer

**File: `src/components/AppLayout.tsx`**

Add a footer between `</main>` and the bottom nav. Content:
- `כל הזכויות שמורות, LucidRent Maps` (copyright text)
- Mail icon → `mailto:michaelpalmor@gmail.com`
- LinkedIn icon → `https://www.linkedin.com/in/michaelpalmor/` (target=_blank)

Style: subtle, compact, centered, RTL-friendly. Use `text-muted-foreground text-xs` styling. Sits above the bottom nav padding.

## 3. Interaction Audit & Fixes

After reviewing the codebase, here are the issues found:

**A. Map page — no "add field" issue exists in map code itself.** The map page (`SearchMap.tsx`) has filters and property markers — no "add field" button. The user likely confused this with the Field Settings page. The FieldSettings page's "add field" dialog looks functional. Will verify no issues.

**B. Contact cards — no edit/delete capability.** Currently contacts can only be added, not edited or deleted. Add a simple delete button per contact card.

**C. Invite flow in Settings** — currently shows a toast saying "in development." This is intentional MVP behavior, leave as-is but ensure the button doesn't look broken.

**D. PropertyInfoCard on map** — the "פתח נכס" button uses `useNavigate` inside an InfoWindow, which may not work properly inside Google Maps InfoWindow. Will verify it works.

## Files to Modify

1. **`src/pages/Contacts.tsx`** — Add WhatsApp button, phone call link, delete contact action
2. **`src/components/AppLayout.tsx`** — Add footer section
3. No database changes needed

## What stays unchanged
- All property flows, scoring, custom fields, media
- Map functionality, comparison, settings, auth
- All existing routes and navigation


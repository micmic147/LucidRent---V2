

# Welcome Page Enhancements: Dashboard Mockup + Scroll Animations

## Changes

### 1. Install framer-motion
Add `framer-motion` as a dependency.

### 2. Add a static dashboard mockup to the hero — `src/pages/Welcome.tsx`
Below the CTA buttons in the hero section, add a styled visual preview of the dashboard. This will be a **static HTML/CSS mockup** (not a screenshot) that mimics the dashboard layout:

- A macOS-style window frame (rounded corners, traffic-light dots, subtle shadow)
- Inside: a simplified mock of the Dashboard — greeting header, 6 stat cards strip, a couple of property cards with scores/badges
- All in Hebrew, using the existing design tokens (primary blue, muted backgrounds, badges)
- Styled smaller on mobile, wider on desktop, with a slight perspective tilt for depth

This approach avoids needing an actual screenshot and keeps everything in code, responsive, and on-brand.

### 3. Add scroll animations with framer-motion — `src/pages/Welcome.tsx`
Wrap each section's content in a `motion.div` with `whileInView` fade-up animation:

```tsx
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-50px" }}
  transition={{ duration: 0.5 }}
>
```

- Hero content: fade-in on load (no scroll trigger needed)
- Features, Why, How it Works, Trust, Final CTA: each gets a `whileInView` fade-up
- Feature cards: staggered animation using `transition.delay` based on index
- Steps: staggered similarly

### Files to modify
- `src/pages/Welcome.tsx` — add mockup component + framer-motion animations
- `package.json` — add framer-motion dependency

### What stays unchanged
- All existing app functionality
- Routing, auth, database, layout
- Welcome page content and structure (only enhanced, not replaced)


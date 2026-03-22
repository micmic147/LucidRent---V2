# Memory: index.md
Updated: now

Hebrew RTL rental decision engine for couples in Israel. Uses Heebo font (300-900 weights).

## Brand
- Primary: emerald/teal green (160 84% 39%) — matches logo
- Accent: same green family (160 60% 45%)
- Background: cool gray (220 20% 97%)
- Brand-dark: (220 25% 12%)
- Logo: src/assets/logo-2.png (compass+key crystal design)

## Design System
- ALL UI must be Hebrew RTL
- Font: Heebo (Google Fonts), extrabold for headings
- Backend: Lovable Cloud (Supabase)
- Schema: workspaces → profiles → properties (shared workspace model for couples)
- Auto-create workspace + profile on signup via DB trigger
- Mobile-first with bottom navigation
- Cards: rounded-xl, border-border/60, shadow-card
- Shadows: card, card-hover, elevated (defined in tailwind.config.ts)
- Surface token: --surface for layered backgrounds

## Removals
- Old logo.png replaced by logo-2.png
- Blue primary (217 91% 60%) replaced with green (160 84% 39%)

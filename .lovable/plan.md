

# Upgrade Plan: Dashboard, Comparison, Settings, Collaboration

## Current State

**Dashboard**: Basic stats grid (total, risky, over-budget, no-visit, low-data), top candidates, upcoming actions, recent activity. Missing: active vs rejected count, attention-needed section, search health stats, stronger empty state.

**Comparison**: Functional table with 14 rows, best/worst highlighting, hard-constraint warnings. Missing: more comparison dimensions (light, quiet, privacy, ventilation, convenience, entry date, bathtub, bars, balcony, data completion %), decision-support summary at bottom, personal ratings, better empty/partial states.

**Settings**: Budget fields, hard requirements switches, weight sliders, basic member list. Missing: workspace name/city fields, scoring transparency explanation, deal-breakers textarea, proper invite flow, member display names.

**Collaboration**: Members shown as truncated UUIDs, invite just shows a toast with no actual DB write. No shared vs personal data clarity.

---

## Implementation Plan

### 1. Dashboard (`Dashboard.tsx`) — Full Rewrite

**Top summary strip**: 6 compact stat cards in a responsive grid:
- Total properties, Active (non-rejected), Top candidates (score >= 70), Over budget, Critical red flags, Missing data (< 50%)

**Top candidates section**: Top 3 by final_match_score with address, score badge, budget badge, status, red flag count, next action

**Attention needed section**: Query-driven list of properties needing action:
- No visit yet (cross-reference visits table)
- Critical red flags (red_flag_count > 0)
- No decision set
- Not updated in 14+ days
- Data completion < 30%

**Next actions section**: Properties with next_action_due_date within 7 days

**Search health card**: Simple stats — avg true_monthly_cost of active properties, avg final_match_score, count by status breakdown, % with visits

**Enhanced empty state**: Two CTAs — "הוסף נכס ראשון" and "הגדר העדפות חיפוש", with brief value explanation

**Recent activity**: Keep existing recent list by last_activity_at

### 2. Comparison (`Compare.tsx`) — Major Enhancement

**Expanded comparison rows** organized in groups:
- Core: address, city, status, decision, rent, true cost, rooms, size, floor, entry date
- Requirements: mamad, elevator, parking, bathtub, bars, balcony sqm, steps to entrance
- Quality: natural light, quiet, privacy, ventilation, daily convenience
- Scores: winter, family, risk, final match, budget status, red flags, data completion %

**Decision support summary** at bottom of comparison table:
- Strongest property (highest final_match_score)
- Riskiest (highest risk_score)
- Properties failing hard constraints
- Properties needing more data before decision

**Personal ratings rows**: Query user_property_ratings for selected properties, show gut_feeling and would_sign_today per user

**Better property selector**: Show budget status badge and red flag count in selector list

**Partial state handling**: Show comparison even with 1 property (no best/worst highlighting), message prompting to add more

### 3. Settings (`Settings.tsx`) — Structured Upgrade

**Search basics section** (new):
- Workspace name (editable, from workspaces table)
- City/area focus (from workspaces table)

**Budget section**: Keep existing, add helper text

**Hard requirements section**: Keep existing, add visual distinction between hard ("חובה") vs soft ("מועדף") with labels

**Weights section**: Keep existing sliders, add explanation paragraph: "המשקלות קובעים את ציון ההתאמה הסופי. ערך גבוה יותר = השפעה חזקה יותר על הציון."

**Deal breakers textarea**: Add free-text field for deal_breakers_notes

**Scoring transparency section** (new card):
- Hebrew explanation of how scoring works
- What counts as hard constraint vs soft preference
- How budget affects score
- Static informational content, not interactive

### 4. Collaboration — Functional Invite + Display

**Member display**: Query profiles table to show display_name instead of UUID. Show "את/ה" for current user.

**Invite flow**: Actually insert into workspace_members with invitation_status='pending' when inviting. Look up if email exists in profiles first (informational only — the record is created regardless for future signup handling).

**Shared vs personal clarity**: In comparison view, label personal ratings clearly with user display name. Add section header "דירוגים אישיים" in comparison.

---

## Files to Modify
- `src/pages/Dashboard.tsx` — full upgrade with all sections
- `src/pages/Compare.tsx` — expanded rows, decision summary, ratings, groups
- `src/pages/Settings.tsx` — workspace fields, deal breakers, transparency section

## No schema changes needed




# MVP Refinement Plan — Audit Results & Improvements

## Audit Findings

### What's solid (keep as-is)
- All 13 tables with proper RLS and workspace-scoped security
- 25 Hebrew question templates + 15 red flag templates seeded
- DB triggers: auto-create questions on property insert, auto-flag moisture on visit, handle_new_user with workspace+members+preferences
- Quick Add Property form, Properties list with filters/sort, Visit Form with full checklist
- Contacts CRUD, workspace_members table with roles
- Full Hebrew RTL layout with Heebo font, bottom nav

### Critical Gaps Found

| Gap | Severity |
|-----|----------|
| No scoring engine — all score columns are always null | Critical |
| No property edit capability (70+ columns can't be edited after creation) | Critical |
| No score explanation UI (strengths/weaknesses/hard constraints) | High |
| No manual red flag creation from templates | High |
| No answer text input on questions (only toggle) | High |
| No personal ratings tab (user_property_ratings) | High |
| No decision/summary tab on property detail | High |
| No property status editing from detail page | Medium |
| Dashboard missing decision-support widgets | Medium |
| Comparison lacks visual best/worst highlighting | Medium |

---

## Implementation Plan (6 work items)

### 1. Scoring Engine — `src/lib/scoring.ts`

Create a TypeScript module with pure functions:
- `computeTrueMonthlyCost(property)` — rent + vaad + arnona/2 + electricity + water + parking
- `computeCostPerSqm(property)` — true_monthly_cost / size_sqm  
- `computeWithinBudgetStatus(trueCost, maxBudget)` — returns "במסגרת התקציב" / "גבולי" / "מעל התקציב"
- `computeWinterScore(property)` — 0-100 from heating, windows, insulation, moisture, hot water, boiler, ventilation
- `computeFamilyScore(property)` — 0-100 from mamad, elevator, steps, bathtub, bars, quiet, parks, schools, safe balcony
- `computeRiskScore(property, redFlagCount, redFlags)` — 0-100 from flags, severity, moisture, building condition, contract flexibility
- `computeFinalMatchScore(property, preferences)` — weighted sum using workspace preference weights
- `getStrengths(property)` — returns Hebrew string[] of major strengths
- `getWeaknesses(property)` — returns Hebrew string[] of major weaknesses  
- `getHardConstraintFailures(property, preferences)` — returns Hebrew string[] of hard constraint mismatches (no mamad when required, over budget, etc.)

Scores are computed client-side and saved to the properties table on property save/edit.

### 2. Property Edit & Detail Enhancement

**New component: `PropertyEditPage.tsx`** (route `/properties/:id/edit`)
- Full form for all 70+ property columns, organized in sections:
  - פרטים בסיסיים (rooms, size, floor, entry date, furnished level)
  - מאפיינים (mamad, elevator, parking, storage, bars, bathtub, AC, heating)
  - מצב ואיכות (condition ratings, insulation, windows, boiler, light, quiet, ventilation, privacy)
  - סביבה ומיקום (transport, parking area, main road, noise, daily convenience, park, schools, safety)
  - פיננסי (all cost fields, contract terms, guarantee)
  - הערות ופעולות (summary notes, next action, next action due date, decision)
- On save: compute all scores via scoring engine, save to DB

**Enhanced PropertyDetail tabs** — add 3 missing tabs:
- **דירוג אישי** (`PropertyRatingsTab.tsx`) — gut feeling, daily life, family, winter (1-5 stars each), would_sign_today toggle, personal notes. Uses user_property_ratings table with upsert.
- **סיכום והחלטה** (`PropertyDecisionTab.tsx`) — shows score breakdown with Hebrew explanations, strengths list, weaknesses list, hard-constraint failures with warning icons, budget status badge, current decision selector (להתקדם/להמתין/לוותר), status selector with all Hebrew statuses.
- **Score explanation card** on Overview tab — visual breakdown of final_match_score showing each dimension's contribution, color-coded strengths/weaknesses.

**Add edit button** on PropertyDetail header linking to edit page.
**Add status change** dropdown on PropertyDetail header.

### 3. Questions & Red Flags Enhancements

**Questions tab improvements:**
- Add inline `Input` for answer text (shown when marking as answered)
- Add "needs follow-up" toggle per question
- Add follow-up note input
- Show stage labels correctly (the current code maps `phone`/`visit`/`pre_sign` — works)

**Red flags tab improvements:**
- Add "הוסף דגל" button that opens a dialog
- Dialog shows list of red_flag_templates to pick from, with severity pre-filled
- Also allow custom free-text red flag
- Add "resolve" toggle per flag with resolved_note input

### 4. Enhanced Dashboard

Add these widgets to Dashboard:
- **דירות ללא ביקור** — properties with 0 visits (query visits table grouped by property)
- **חסרות מידע** — properties with data_completion_percent < 50 (computed by scoring engine)
- **פעולות המשך קרובות** — properties with next_action_due_date approaching (within 7 days)
- Keep existing: total properties, top candidates, over-budget, risky, recent activity

### 5. Comparison View Enhancement

- Add visual highlighting: green background for best value per row, red for worst
- Add budget status row and hard-constraint failure markers (⚠️ icon)
- Add personal ratings row (if available)
- Show within_budget_status as colored badge per property

### 6. Collaboration Foundation on Settings/Profile

- Add "הזמן שותף" section to Settings page with email input
- Insert into workspace_members with invitation_status='pending'
- Show current workspace members list on Settings page
- Note: actual email sending is Phase 2, but the data structure works now

---

## Files to Create
- `src/lib/scoring.ts` — scoring engine
- `src/pages/PropertyEdit.tsx` — full property edit form
- `src/components/property/PropertyRatingsTab.tsx` — personal ratings
- `src/components/property/PropertyDecisionTab.tsx` — decision summary + score explanation

## Files to Modify
- `src/App.tsx` — add PropertyEdit route
- `src/pages/PropertyDetail.tsx` — add tabs, edit button, status dropdown
- `src/components/property/PropertyOverviewTab.tsx` — add score explanation card
- `src/components/property/PropertyQuestionsTab.tsx` — add answer input, follow-up
- `src/components/property/PropertyRedFlagsTab.tsx` — add manual flag creation, resolve
- `src/pages/Dashboard.tsx` — add decision-support widgets
- `src/pages/Compare.tsx` — add visual highlighting
- `src/pages/Settings.tsx` — add invite member section

## No schema changes needed
All tables and columns already exist. This is purely a frontend/logic pass.


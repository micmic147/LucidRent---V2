

# Decision Engine for Renters — Full MVP Build Plan

## Current State

The project has a basic foundation: 3 tables (workspaces, profiles, properties with minimal fields), simple auth, and basic CRUD pages. The spec requires expanding to 13 tables with scoring, comparison, visit tracking, questions, red flags, and collaboration features.

This is a large build. I will execute it in 3 phases across multiple messages. Below is the full plan.

---

## Phase A — Schema + Architecture Foundation

### A1: Database Migration (massive schema expansion)

Drop the CHECK constraint on properties.status and expand the properties table with ~70 new columns matching the spec. Then create 9 new tables:

```text
workspace_members    — collaboration & roles
workspace_preferences — budget, weights, hard constraints
contacts             — broker/landlord contacts
property_contacts    — many-to-many link
visits               — inspection checklists
question_templates   — Hebrew question bank (seeded)
property_questions   — per-property question tracking
red_flag_templates   — Hebrew red flag bank (seeded)
property_red_flags   — per-property red flags
user_property_ratings — personal scores per user
```

All tables get RLS policies scoped via workspace membership. A `workspace_members` table replaces the current implicit membership through profiles.workspace_id.

**Key RLS pattern**: Create a `is_workspace_member(workspace_id, user_id)` security definer function to avoid recursive RLS checks.

### A2: Seed Data (in same migration)

Insert ~25 question_templates across 3 stages (phone call, visit, pre-signing) and ~15 red_flag_templates — all in Hebrew.

### A3: DB Triggers & Functions

- `update_updated_at_column` — already exists
- Update `handle_new_user` to also create a workspace_members row with role='owner'
- Trigger on property INSERT to auto-generate property_questions from active templates
- Trigger on visits INSERT: update property.last_activity_at, auto-create red flag if moisture_found=true
- Function to compute true_monthly_cost, cost_per_sqm, within_budget_status, winter_score, family_score, risk_score, final_match_score — called via trigger on property UPDATE

### A4: Update Navigation Shell

Expand bottom nav and add routes for all new screens:
- `/` — Dashboard
- `/properties` — All Properties
- `/properties/new` — Quick Add
- `/properties/:id` — Property Detail (tabbed)
- `/properties/:id/visit/new` — Visit Form
- `/contacts` — Contacts
- `/compare` — Comparison View
- `/settings` — Workspace Preferences
- `/profile` — Profile + Collaboration

---

## Phase B — Core CRUD & Features

### B1: Expanded Quick Add Property

Mobile-first form with minimum required fields: address, city, rooms, monthly_rent, source, source_url, optional contact. Auto-sets status="חדש".

### B2: Property Detail Page (Tabbed)

Tabs: סקירה | פרטים | פיננסי | ביקורים | שאלות | דגלים אדומים | דירוג | החלטה

Each tab is a separate component. The overview tab shows score breakdown, budget status, strengths/weaknesses, and hard-constraint warnings.

### B3: Properties List Enhancement

Add filters (status, city, budget status), sorting (score, rent, date), search by address/title. Show chips for score, budget, red flags, status.

### B4: Contact CRUD

Add/edit contacts. Link contacts to properties via property_contacts. Show linked contacts on property detail.

### B5: Visit Form

Mobile-first inspection checklist with toggles for water pressure, AC, windows, cell reception, moisture, noise, mamad, smoke detector. Notes field and overall impression rating.

### B6: Questions System

Display property_questions grouped by stage. Toggle asked/answered. Track follow-up notes. Show unanswered count badge.

### B7: Red Flags System

Add red flags manually from templates or custom. Show severity badges. Auto-created flag from moisture detection in visits.

### B8: Personal Ratings

Each user rates: gut feeling, daily life fit, family fit, winter fit, would-sign-today. Stored per user per property.

---

## Phase C — Scoring, Dashboard, Comparison, Collaboration

### C1: Scoring Engine (Client-side TypeScript)

Transparent scoring functions computing:
- `true_monthly_cost` = rent + vaad + arnona/2 + electricity + water + parking
- `cost_per_sqm` = true_monthly_cost / size_sqm
- `within_budget_status` based on workspace max_budget
- `winter_score` (0-100) from heating, windows, insulation, moisture, hot water
- `family_score` (0-100) from mamad, elevator, steps, bathtub, bars, quiet, parks, schools
- `risk_score` (0-100) from red flags, moisture, building condition, contract flexibility
- `final_match_score` using workspace preference weights

Scores saved to properties table on edit. Displayed with Hebrew explanation of strengths/weaknesses/hard-constraint failures.

### C2: Enhanced Dashboard

Stats: total properties, top candidates (highest score), over-budget count, risky count, recent activity, upcoming next actions. Quick links to add property, compare top picks.

### C3: Comparison View

Desktop-optimized side-by-side comparison of 2-5 selected properties. Rows for key dimensions (price, size, score, winter, family, risk). Visual highlighting of best/worst per row. Hard-constraint failure markers.

### C4: Workspace Collaboration

- Settings page with workspace preferences (budget, weights, required features)
- Invite partner by email (creates workspace_members with status=pending)
- Accept/decline invitation flow
- Show workspace members on profile/settings page

---

## Technical Decisions

- **Scoring**: Computed client-side in TypeScript utility functions, saved to DB on property save. Not a DB function — keeps logic transparent, testable, and easy to show explanations.
- **RLS**: All new tables use workspace-scoped RLS via `is_workspace_member()` security definer function.
- **Status values**: Stored as text, not enum, for flexibility. Validated in UI.
- **Workspace membership**: Replaces current profiles.workspace_id approach with proper workspace_members table. Profiles still has workspace_id for backward compat but workspace_members is the source of truth for access.
- **No breaking changes to auth**: The handle_new_user trigger is updated to also insert into workspace_members.

## Implementation Order

I will implement across multiple messages:
1. **Message 1**: Full database migration (all tables, RLS, triggers, seed data)
2. **Message 2**: Navigation shell, Quick Add, Properties list with filters
3. **Message 3**: Property Detail (tabbed), Contact CRUD
4. **Message 4**: Visit Form, Questions, Red Flags
5. **Message 5**: Scoring engine, Ratings, Dashboard
6. **Message 6**: Comparison view, Collaboration/Settings, polish

## What Remains After MVP

- Partner invitation email notifications
- Advanced role permissions (viewer restrictions)
- PDF/export
- Photo uploads
- External integrations
- Push notifications for next actions


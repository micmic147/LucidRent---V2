

# Confidence/Completeness Meter + Comparison Insights

## Overview
Upgrade the existing `computeDataCompletionPercent` in `scoring.ts` into a rich completeness/confidence engine, add comparison insight summaries, and surface these across the app.

## 1. Upgrade Scoring Engine — `src/lib/scoring.ts`

Replace the simple `computeDataCompletionPercent` with a weighted category-based system. Add new exported functions:

**`computeDetailedCompleteness(property, visitCount, answeredQuestionCount, totalQuestionCount)`**

Returns:
```ts
{
  percent: number,                    // 0-100
  confidenceState: string,            // Hebrew state label
  decisionReadiness: string,          // Hebrew readiness label  
  missingItems: string[],             // Hebrew list of missing info
  categoryBreakdown: { category: string, percent: number, missing: string[] }[]
}
```

**Categories with weights:**
- בסיסי (25%): address, city, rooms, monthly_rent, size_sqm, entry_date
- פיננסי (20%): monthly_rent, vaad_bayit, arnona_bimonthly, electricity_estimate, contract_duration_months, guarantee_amount
- מפרט פיזי (20%): has_mamad, has_elevator, has_parking, has_ac, has_heating, double_glazed_windows, overall_condition_rating
- ביקורים (15%): visitCount >= 1, plus bonus if >= 2
- שאלות ובדיקות (10%): answeredQuestionCount / totalQuestionCount ratio
- סיכונים (10%): red_flag_count known, risk_score computed

**Confidence states:**
- < 25%: "מידע חלקי מאוד"
- 25-50%: "מידע בסיסי בלבד"
- 50-75%: "תמונה טובה"
- 75-90%: "כמעט מוכן להחלטה"
- ≥ 90%: "מוכן להחלטה"

**`generateComparisonInsights(properties, prefs)`**

Returns an array of Hebrew insight strings by comparing properties on budget, family_score, winter_score, risk_score, final_match_score, completeness, and hard constraints.

## 2. New Component — `src/components/property/PropertyCompletenessCard.tsx`

A reusable card showing:
- Circular or bar progress with percent
- Confidence state badge
- Category breakdown bars
- Missing items list (collapsible)

Used in PropertyDetail (as a card in the overview or decision area) and optionally in PropertyOverviewTab.

## 3. Modified Files

### `src/pages/PropertyDetail.tsx`
- Fetch visit count and question stats for the property
- Compute `computeDetailedCompleteness` and pass to a `PropertyCompletenessCard` rendered in the overview/decision area

### `src/components/property/PropertyDecisionTab.tsx`
- Add `PropertyCompletenessCard` at the top of the decision tab, showing full completeness breakdown

### `src/pages/Compare.tsx`
- Add completeness percent + confidence state as a comparison row
- Add a new "תובנות השוואה" card below the comparison table using `generateComparisonInsights`
- Insights like: "הדירה החזקה ביותר בתקציב: X", "הדירה המוכנה ביותר לחורף: Y", "דירה Z נפסלת בגלל תנאי חובה", etc.

### `src/pages/Properties.tsx`
- Add a small completeness badge/chip on each property card (e.g., "72%" with color coding)

### `src/pages/Dashboard.tsx`
- Add "דירות עם מידע חסר" widget: properties with completeness < 50%
- Add "כמעט מוכנות להחלטה" widget: properties with completeness 75-90%

## 4. No Database Changes
All completeness is computed client-side from existing data. No new tables or columns needed.

## Files Summary

### Create
- `src/components/property/PropertyCompletenessCard.tsx`

### Modify
- `src/lib/scoring.ts` — add `computeDetailedCompleteness` + `generateComparisonInsights`
- `src/pages/PropertyDetail.tsx` — fetch visit/question counts, render completeness card
- `src/components/property/PropertyDecisionTab.tsx` — add completeness card
- `src/pages/Compare.tsx` — add completeness row + insights card
- `src/pages/Properties.tsx` — add completeness chip on cards
- `src/pages/Dashboard.tsx` — add completeness-based widgets

### Unchanged
- All existing scoring logic, database, auth, contacts, media, custom fields, timeline, follow-ups


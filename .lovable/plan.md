

# Israeli City + Street Autocomplete

## Approach

Use the official Israeli government open-data API (`data.gov.il`) as the data source. Create two DB tables (`official_cities`, `official_streets`) and an edge function to fetch/seed data from the API. Build reusable Combobox components for city and street selection.

## Database Migration

**Two new tables + two new columns on `properties`:**

```sql
-- official_cities: ~1300 rows
CREATE TABLE public.official_cities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_code integer UNIQUE NOT NULL,
  city_name_he text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.official_cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read cities" ON public.official_cities FOR SELECT TO authenticated USING (true);
CREATE INDEX idx_official_cities_name ON public.official_cities (city_name_he);

-- official_streets: ~30k rows
CREATE TABLE public.official_streets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_code integer NOT NULL,
  street_code integer NOT NULL,
  street_name_he text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(city_code, street_code)
);
ALTER TABLE public.official_streets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read streets" ON public.official_streets FOR SELECT TO authenticated USING (true);
CREATE INDEX idx_official_streets_city ON public.official_streets (city_code);
CREATE INDEX idx_official_streets_name ON public.official_streets (street_name_he);

-- Add structured address codes to properties
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS city_code integer,
  ADD COLUMN IF NOT EXISTS street_code integer,
  ADD COLUMN IF NOT EXISTS street text,
  ADD COLUMN IF NOT EXISTS house_number text;
```

## Edge Function: `seed-address-data`

A one-time-callable edge function that:
1. Fetches cities from `https://data.gov.il/api/3/action/datastore_search?resource_id=5c78e9fa-c2e2-4571-b4d8-e476b4a25e09&limit=2000`
2. Fetches streets from `https://data.gov.il/api/3/action/datastore_search?resource_id=a7296d1a-f8c9-4b70-96c2-6ebb4352f8e3&limit=50000` (paginated)
3. Upserts into `official_cities` and `official_streets`
4. Returns count summary

## New Components

### `src/components/address/CityAutocomplete.tsx`
- Combobox using Popover + Command pattern
- Queries `official_cities` with `.ilike('city_name_he', '%${query}%')` (debounced 200ms)
- Props: `value: string`, `cityCode: number | null`, `onChange(cityName, cityCode)`
- Shows dropdown with matching cities
- RTL, Hebrew placeholder "חיפוש עיר..."
- Falls back to free text if no match (for legacy/edge cases)

### `src/components/address/StreetAutocomplete.tsx`
- Same Combobox pattern
- Props: `cityCode: number | null`, `value: string`, `streetCode: number | null`, `onChange(streetName, streetCode)`
- Disabled with message "יש לבחור עיר קודם" when `cityCode` is null
- Queries `official_streets` filtered by `city_code` + `.ilike('street_name_he', '%${query}%')`

## Modified Files

### `src/pages/AddProperty.tsx`
- Replace city `<Input>` with `<CityAutocomplete>`
- Add state: `cityCode`, `street`, `streetCode`, `houseNumber`
- Replace address `<Input>` with `<StreetAutocomplete>` + house number `<Input>`
- When city changes, clear street/streetCode
- Save `city_code`, `street`, `street_code`, `house_number` to properties
- Compose `address` display string from `street + house_number`

### `src/pages/PropertyEdit.tsx`
- Replace city `<Input>` with `<CityAutocomplete>` bound to `form.city` / `form.city_code`
- Replace address `<Input>` with `<StreetAutocomplete>` + house number field
- When city changes via `set("city", ...)`, also clear `street`, `street_code`
- Legacy properties without `city_code` show city name in the combobox input (editable)

## Files Summary

### Create
- `src/components/address/CityAutocomplete.tsx`
- `src/components/address/StreetAutocomplete.tsx`
- `supabase/functions/seed-address-data/index.ts`

### Modify
- `src/pages/AddProperty.tsx` — use new autocomplete components
- `src/pages/PropertyEdit.tsx` — use new autocomplete components

### Database
- Migration: create `official_cities`, `official_streets`, add columns to `properties`


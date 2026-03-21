

# Search Map Feature — LucidRent

## Overview
Add an interactive Google Maps view ("מפת חיפוש") showing workspace properties on a map with filters and info cards.

## Architecture

### Database Migration
Add geocoding columns to `properties` table:
- `latitude` (numeric, nullable)
- `longitude` (numeric, nullable)  
- `geocoding_status` (text, default 'pending') — values: pending, success, failed, manual
- `formatted_address` (text, nullable)
- `place_id` (text, nullable)
- `geocoded_at` (timestamptz, nullable)
- `geocoding_error_message` (text, nullable)
- `map_visibility` (boolean, default true)
- `location_confidence` (text, nullable) — high, medium, low

### Edge Function: `geocode-address`
- Accepts `{ propertyId, address, city }` 
- Uses Google Maps Geocoding API to resolve coordinates
- Updates the property row with lat/lng, status, confidence, formatted_address, place_id
- Requires `GOOGLE_MAPS_API_KEY` secret

### Frontend: Google Maps Integration
- Install `@react-google-maps/api` package
- Load Google Maps with the same API key via `VITE_GOOGLE_MAPS_API_KEY` (public, restricted to domain)

### New Page: `src/pages/SearchMap.tsx`
- Route: `/map` in AppLayout
- Nav label: "מפה" with Map icon in bottom nav (6th item)
- Fetches all workspace properties with valid lat/lng
- Desktop: map (70%) + side panel list (30%)
- Mobile: full map + bottom sheet with property cards

### Map Component: `src/components/map/PropertyMap.tsx`
- Google Map centered on Israel (31.5, 34.8, zoom 8)
- Custom markers colored by status (using statusColors palette)
- Click marker → info window with Hebrew property summary card

### Info Card: `src/components/map/PropertyInfoCard.tsx`
- Shows: address, city/neighborhood, monthly rent, true monthly cost, rooms, status badge, final match score, budget badge
- "פתח נכס" button linking to `/properties/:id`

### Filters Panel: `src/components/map/MapFilters.tsx`
- Status filter (dropdown)
- Toggle filters: רק במסגרת התקציב, רק עם ממ"ד, רק מועמדים מובילים, רק בלי דגל אדום קריטי
- Hebrew labels, RTL layout

### Geocoding Trigger
- In `AddProperty.tsx` and `PropertyEdit.tsx`: after save, call the edge function to geocode
- Non-blocking — fire-and-forget, property is usable without coordinates

### Ungeocodable Properties Notice
- Banner at top of map page: "X נכסים לא מוצגים על המפה — יש לעדכן את הכתובת"

## Files to Create
- `supabase/functions/geocode-address/index.ts`
- `src/pages/SearchMap.tsx`
- `src/components/map/PropertyMap.tsx`
- `src/components/map/PropertyInfoCard.tsx`
- `src/components/map/MapFilters.tsx`

## Files to Modify
- `src/components/AppLayout.tsx` — add map nav item
- `src/App.tsx` — add `/map` route
- `src/pages/AddProperty.tsx` — trigger geocoding after save
- `src/pages/PropertyEdit.tsx` — trigger geocoding after address change

## Database Changes
- Migration: add 9 geocoding columns to properties table

## Secrets Needed
- `GOOGLE_MAPS_API_KEY` — for edge function geocoding + frontend map display

## Assumptions
- Google Maps API key will be provided by user (geocoding + maps JS API enabled)
- The same key is used as a build-time env var `VITE_GOOGLE_MAPS_API_KEY` for the frontend map and as an edge function secret for geocoding
- Israel-centric default map center
- Bottom nav can accommodate 6 items (compact layout)


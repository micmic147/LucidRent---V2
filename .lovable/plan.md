

# Add Google Maps API Key to Frontend

## What's Needed
The Google Maps API key (`AIzaSyBuNCNnwYAqCvXfRmFvL76DUaHV3FUxieQ`) is a **publishable client-side key** (domain-restricted). It needs to be available at build time as `VITE_GOOGLE_MAPS_API_KEY` for the map to load.

## Current State
- `SearchMap.tsx` reads `import.meta.env.VITE_GOOGLE_MAPS_API_KEY` — currently empty, so the map shows "מפתח Google Maps לא הוגדר"
- The edge function `geocode-address` already uses the server-side `GOOGLE_MAPS_API_KEY` secret (already configured) for geocoding — this is secure and stays as-is

## Plan

### 1. Store the key in `src/lib/constants.ts`
Since this is a **public, domain-restricted** API key, it's safe to store directly in the codebase. Add:
```typescript
export const GOOGLE_MAPS_API_KEY = "AIzaSyBuNCNnwYAqCvXfRmFvL76DUaHV3FUxieQ";
```

### 2. Update `SearchMap.tsx`
Import the key from constants instead of reading from `import.meta.env`:
```typescript
import { GOOGLE_MAPS_API_KEY } from "@/lib/constants";
const GOOGLE_MAPS_KEY = GOOGLE_MAPS_API_KEY;
```

No other changes needed. The geocoding edge function already works server-side with its own secret.

## Files to Modify
- `src/lib/constants.ts` — add the API key
- `src/pages/SearchMap.tsx` — import from constants


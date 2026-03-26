/**
 * Centralized staleTime / gcTime configuration for query categories.
 *
 * staleTime  – how long data is considered fresh (no background refetch)
 * gcTime     – how long inactive data stays in memory before GC
 */

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/** Static / reference data — almost never changes */
export const REFERENCE_CACHE = {
  staleTime: 24 * HOUR,
  gcTime: 7 * 24 * HOUR,
} as const;

/** Workspace configuration — changes infrequently */
export const CONFIG_CACHE = {
  staleTime: 10 * MINUTE,
  gcTime: 30 * MINUTE,
} as const;

/** Core workspace data — changes with mutations */
export const WORKSPACE_DATA_CACHE = {
  staleTime: 2 * MINUTE,
  gcTime: 10 * MINUTE,
} as const;

/** Frequently-changing sub-resources (visits, flags, questions) */
export const SUBRESOURCE_CACHE = {
  staleTime: 1 * MINUTE,
  gcTime: 5 * MINUTE,
} as const;

/** Dashboard / derived — short stale, computed from fresh data */
export const DASHBOARD_CACHE = {
  staleTime: 1 * MINUTE,
  gcTime: 5 * MINUTE,
} as const;

/** Default app-level query client config */
export const DEFAULT_QUERY_CONFIG = {
  staleTime: 2 * MINUTE,
  gcTime: 10 * MINUTE,
  refetchOnWindowFocus: true,
  retry: 1,
} as const;

/**
 * Centralized query key factory for LucidRent.
 *
 * Every key is scoped by workspace (and optionally user) to prevent
 * cross-workspace / cross-user cache leakage.
 *
 * Convention:
 *   queryKeys.<domain>.<scope>(params)
 *
 * Key shape:
 *   [domain, scope, ...identifiers]
 *   workspace-scoped keys always include workspaceId as 2nd element.
 */

// ─── Reference / global (user-independent, workspace-independent) ────
export const referenceKeys = {
  all: ["reference"] as const,
  cities: () => ["reference", "cities"] as const,
  streets: (cityCode: number) => ["reference", "streets", cityCode] as const,
  questionTemplates: () => ["reference", "question-templates"] as const,
  redFlagTemplates: () => ["reference", "red-flag-templates"] as const,
  helpCenter: () => ["reference", "help-center"] as const,
  mapsKey: () => ["reference", "maps-key"] as const,
};

// ─── Workspace-scoped keys ───────────────────────────────────────────
export const workspaceKeys = {
  all: (wsId: string) => ["workspace", wsId] as const,

  // Workspace config
  detail: (wsId: string) => ["workspace", wsId, "detail"] as const,
  preferences: (wsId: string) => ["workspace", wsId, "preferences"] as const,
  members: (wsId: string) => ["workspace", wsId, "members"] as const,
  fieldDefinitions: (wsId: string) => ["workspace", wsId, "field-definitions"] as const,

  // Properties
  properties: (wsId: string) => ["workspace", wsId, "properties"] as const,
  property: (wsId: string, propId: string) => ["workspace", wsId, "property", propId] as const,
  propertiesMap: (wsId: string) => ["workspace", wsId, "properties-map"] as const,
  coverMedia: (wsId: string) => ["workspace", wsId, "cover-media"] as const,

  // Property sub-resources
  visits: (wsId: string, propId: string) => ["workspace", wsId, "visits", propId] as const,
  visitCount: (wsId: string, propId: string) => ["workspace", wsId, "visit-count", propId] as const,
  allVisits: (wsId: string) => ["workspace", wsId, "all-visits"] as const,
  questions: (wsId: string, propId: string) => ["workspace", wsId, "questions", propId] as const,
  questionStats: (wsId: string, propId: string) => ["workspace", wsId, "question-stats", propId] as const,
  redFlags: (wsId: string, propId: string) => ["workspace", wsId, "red-flags", propId] as const,
  followUps: (wsId: string, propId: string) => ["workspace", wsId, "follow-ups", propId] as const,
  dashboardFollowUps: (wsId: string) => ["workspace", wsId, "dashboard-follow-ups"] as const,
  timeline: (wsId: string, propId: string) => ["workspace", wsId, "timeline", propId] as const,
  beforeSigning: (wsId: string, propId: string) => ["workspace", wsId, "before-signing", propId] as const,
  propertyMedia: (wsId: string, propId: string) => ["workspace", wsId, "property-media", propId] as const,
  primaryContact: (wsId: string, propId: string) => ["workspace", wsId, "primary-contact", propId] as const,
  fieldValues: (wsId: string, propId: string) => ["workspace", wsId, "field-values", propId] as const,

  // Contacts
  contacts: (wsId: string) => ["workspace", wsId, "contacts"] as const,

  // Ratings
  ratings: (wsId: string) => ["workspace", wsId, "ratings"] as const,
  memberProfiles: (wsId: string) => ["workspace", wsId, "member-profiles"] as const,

  // Dashboard
  dashboardSigningItems: (wsId: string) => ["workspace", wsId, "dashboard-signing-items"] as const,
};

// ─── User-scoped keys ────────────────────────────────────────────────
export const userKeys = {
  profile: (userId: string) => ["user", userId, "profile"] as const,
};

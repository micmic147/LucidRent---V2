/**
 * Centralized cache invalidation helpers.
 *
 * Each helper invalidates the correct set of queries after a mutation.
 * Call these instead of scattered `queryClient.invalidateQueries(...)`.
 */

import type { QueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "./queryKeys";

// ─── Property mutations ──────────────────────────────────────────────

/** After creating / deleting a property */
export function invalidatePropertyList(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.properties(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.propertiesMap(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.coverMedia(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardFollowUps(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardSigningItems(wsId) });
}

/** After updating a single property (status, favorite, fields, etc.) */
export function invalidateProperty(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.property(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.properties(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.propertiesMap(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.timeline(wsId, propId) });
}

/** After a full property edit (fields + scores changed) */
export function invalidatePropertyFull(qc: QueryClient, wsId: string, propId: string) {
  invalidateProperty(qc, wsId, propId);
  qc.invalidateQueries({ queryKey: workspaceKeys.fieldValues(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.coverMedia(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardFollowUps(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardSigningItems(wsId) });
}

// ─── Visit mutations ─────────────────────────────────────────────────

export function invalidateVisits(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.visits(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.visitCount(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.allVisits(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.property(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.timeline(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardFollowUps(wsId) });
}

// ─── Questions / red flags / reminders ───────────────────────────────

export function invalidateQuestions(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.questions(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.questionStats(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.property(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.timeline(wsId, propId) });
}

export function invalidateRedFlags(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.redFlags(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.property(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.timeline(wsId, propId) });
}

export function invalidateFollowUps(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.followUps(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardFollowUps(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.timeline(wsId, propId) });
}

export function invalidateBeforeSigning(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.beforeSigning(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.dashboardSigningItems(wsId) });
}

// ─── Media ───────────────────────────────────────────────────────────

export function invalidateMedia(qc: QueryClient, wsId: string, propId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.propertyMedia(wsId, propId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.coverMedia(wsId) });
}

// ─── Contacts ────────────────────────────────────────────────────────

export function invalidateContacts(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.contacts(wsId) });
}

// ─── Schema / field definitions ──────────────────────────────────────

export function invalidateFieldDefinitions(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.fieldDefinitions(wsId) });
}

// ─── Workspace config / preferences ──────────────────────────────────

export function invalidatePreferences(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.preferences(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.properties(wsId) }); // budget status depends on prefs
}

export function invalidateWorkspaceDetail(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.detail(wsId) });
}

// ─── Collaboration ──────────────────────────────────────────────────

export function invalidateMembers(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.members(wsId) });
  qc.invalidateQueries({ queryKey: workspaceKeys.memberProfiles(wsId) });
}

// ─── Ratings ─────────────────────────────────────────────────────────

export function invalidateRatings(qc: QueryClient, wsId: string) {
  qc.invalidateQueries({ queryKey: workspaceKeys.ratings(wsId) });
}

// ─── Full workspace clear (workspace switch) ─────────────────────────

export function clearWorkspaceCache(qc: QueryClient) {
  // Remove all workspace-scoped queries
  qc.removeQueries({ queryKey: ["workspace"] });
}

// ─── Full user clear (logout) ────────────────────────────────────────

export function clearAllUserCache(qc: QueryClient) {
  qc.clear();
}

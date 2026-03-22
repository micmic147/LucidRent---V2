import { supabase } from "@/integrations/supabase/client";

export async function logPropertyEvent(
  workspaceId: string,
  propertyId: string,
  eventType: string,
  eventTitleHe: string,
  eventDescriptionHe?: string | null,
  actorUserId?: string | null,
  metadata?: Record<string, any> | null
) {
  try {
    await supabase.from("property_activity_events" as any).insert({
      workspace_id: workspaceId,
      property_id: propertyId,
      event_type: eventType,
      event_title_he: eventTitleHe,
      event_description_he: eventDescriptionHe || null,
      actor_user_id: actorUserId || null,
      metadata_json: metadata || null,
    });
  } catch (e) {
    console.error("Failed to log activity event:", e);
  }
}

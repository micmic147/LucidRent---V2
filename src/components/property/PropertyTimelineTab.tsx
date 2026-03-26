import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus, RefreshCw, Flag, Calendar, Star, Bell, HelpCircle, Bookmark, Trophy,
  CheckCircle2, AlertTriangle, MessageCircle
} from "lucide-react";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const eventIcons: Record<string, any> = {
  property_created: Plus,
  property_updated: RefreshCw,
  property_status_changed: RefreshCw,
  property_decision_changed: RefreshCw,
  property_favorited: Star,
  property_shortlisted: Bookmark,
  property_top_candidate_marked: Trophy,
  visit_added: Calendar,
  red_flag_added: AlertTriangle,
  red_flag_resolved: CheckCircle2,
  question_answered: HelpCircle,
  reminder_created: Bell,
  reminder_completed: CheckCircle2,
  contact_added: MessageCircle,
  note_added: MessageCircle,
};

const eventColors: Record<string, string> = {
  property_created: "text-primary bg-primary/10",
  property_favorited: "text-yellow-500 bg-yellow-500/10",
  property_shortlisted: "text-blue-500 bg-blue-500/10",
  property_top_candidate_marked: "text-amber-600 bg-amber-600/10",
  visit_added: "text-primary bg-primary/10",
  red_flag_added: "text-destructive bg-destructive/10",
  red_flag_resolved: "text-success bg-success/10",
  reminder_created: "text-warning bg-warning/10",
  reminder_completed: "text-success bg-success/10",
};

function formatDateGroup(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "היום";
  if (date.toDateString() === yesterday.toDateString()) return "אתמול";
  return date.toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
}

const PropertyTimelineTab = ({ propertyId, workspaceId }: Props) => {
  const { data: events, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "timeline", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_activity_events" as any)
        .select("*")
        .eq("property_id", propertyId)
        .order("event_at", { ascending: false })
        .limit(100);
      return (data ?? []) as any[];
    },
  });

  if (isLoading) return <p className="text-center text-muted-foreground py-4">טוען...</p>;

  if (!events || events.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-6 text-center">
          <Calendar className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">אין פעילות מתועדת עדיין</p>
        </CardContent>
      </Card>
    );
  }

  // Group by date
  const grouped: Record<string, any[]> = {};
  events.forEach((ev) => {
    const dateKey = new Date(ev.event_at).toDateString();
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(ev);
  });

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">ציר זמן</h3>
      {Object.entries(grouped).map(([dateKey, evts]) => (
        <div key={dateKey} className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{formatDateGroup(evts[0].event_at)}</p>
          <div className="space-y-1.5">
            {evts.map((ev) => {
              const Icon = eventIcons[ev.event_type] || RefreshCw;
              const colorClass = eventColors[ev.event_type] || "text-muted-foreground bg-muted";
              return (
                <div key={ev.id} className="flex items-start gap-3 p-2.5 rounded-lg border border-border bg-card">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{ev.event_title_he}</p>
                    {ev.event_description_he && (
                      <p className="text-xs text-muted-foreground mt-0.5">{ev.event_description_he}</p>
                    )}
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(ev.event_at).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default PropertyTimelineTab;

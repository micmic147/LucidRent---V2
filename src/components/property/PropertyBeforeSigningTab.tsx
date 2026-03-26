import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ClipboardCheck, ChevronDown, ChevronUp, Bell } from "lucide-react";
import { logPropertyEvent } from "@/lib/activityLog";
import { toast } from "sonner";
import { addDays, format } from "date-fns";

const DEFAULT_ITEMS = [
  { key: "draft_contract", title: "התקבלה טיוטת חוזה", required: true },
  { key: "guarantees", title: "נבדקו ערבויות / בטחונות", required: true },
  { key: "repairs_responsibility", title: "ברור מי אחראי לתיקונים שוטפים", required: true },
  { key: "vaad_bayit", title: "ברור מה גובה ועד הבית", required: true },
  { key: "arnona", title: "ברור מה גובה הארנונה", required: true },
  { key: "defects_checked", title: "נבדקו ליקויים קיימים בדירה", required: true },
  { key: "condition_documented", title: "תועד מצב הדירה לפני כניסה", required: true },
  { key: "entry_date_agreed", title: "סוכם תאריך כניסה", required: true },
  { key: "early_exit_terms", title: "הובהרו תנאי יציאה מוקדמת", required: false },
  { key: "items_staying", title: "ברור מה נשאר בדירה ומה יוצא", required: false },
  { key: "handover_protocol", title: "התקבל / יתקבל פרוטוקול מסירה", required: true },
  { key: "payments_checked", title: "נבדק נושא התשלומים", required: true },
  { key: "emergency_contacts", title: "נבדק מי אנשי הקשר לתקלות", required: false },
  { key: "building_access", title: "נבדקו מפתחות / קוד / כניסה לבניין", required: false },
];

interface Props {
  propertyId: string;
  workspaceId: string;
}

const PropertyBeforeSigningTab = ({ propertyId, workspaceId }: Props) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [seeded, setSeeded] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState<string | null>(null);

  const { data: items, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "before-signing", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_before_signing_items" as any)
        .select("*")
        .eq("property_id", propertyId)
        .order("order_index", { ascending: true });
      return (data ?? []) as any[];
    },
    enabled: !!propertyId && seeded,
  });

  // Seed default items on first load
  useEffect(() => {
    if (seeded) return;
    const seed = async () => {
      const { data: existing } = await supabase
        .from("property_before_signing_items" as any)
        .select("id")
        .eq("property_id", propertyId)
        .limit(1);

      if (!existing || existing.length === 0) {
        const rows = DEFAULT_ITEMS.map((item, i) => ({
          workspace_id: workspaceId,
          property_id: propertyId,
          item_key: item.key,
          item_title_he: item.title,
          is_required: item.required,
          order_index: i,
        }));
        await supabase.from("property_before_signing_items" as any).insert(rows);
      }
      setSeeded(true);
    };
    seed();
  }, [propertyId, workspaceId, seeded]);

  const toggleItem = async (item: any) => {
    const newCompleted = !item.is_completed;
    await supabase
      .from("property_before_signing_items" as any)
      .update({
        is_completed: newCompleted,
        completed_at: newCompleted ? new Date().toISOString() : null,
        completed_by_user_id: newCompleted ? user?.id : null,
      } as any)
      .eq("id", item.id);

    if (newCompleted) {
      await logPropertyEvent(
        workspaceId, propertyId, "before_signing_item_completed",
        `הושלם פריט לפני חתימה: ${item.item_title_he}`, null, user?.id
      );
    }

    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "before-signing", propertyId] });
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "timeline", propertyId] });
  };

  const updateNotes = async (itemId: string, notes: string) => {
    await supabase
      .from("property_before_signing_items" as any)
      .update({ notes } as any)
      .eq("id", itemId);
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "before-signing", propertyId] });
  };

  const createReminder = async (item: any) => {
    const dueDate = format(addDays(new Date(), 3), "yyyy-MM-dd");
    await supabase.from("property_follow_ups").insert({
      workspace_id: workspaceId,
      property_id: propertyId,
      created_by_user_id: user?.id,
      title_he: item.item_title_he,
      description_he: `תזכורת מצ׳קליסט לפני חתימה`,
      reminder_type: "תזכורת לפני חתימה",
      due_date: dueDate,
      priority: item.is_required ? "גבוהה" : "בינונית",
    });
    await logPropertyEvent(
      workspaceId, propertyId, "reminder_created",
      `נוצרה תזכורת: ${item.item_title_he}`, null, user?.id
    );
    toast.success("תזכורת נוצרה בהצלחה");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "follow-ups", propertyId] });
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "timeline", propertyId] });
  };

  if (isLoading || !seeded) return <p className="text-center py-8 text-muted-foreground">טוען...</p>;

  const total = items?.length ?? 0;
  const completed = items?.filter((i: any) => i.is_completed).length ?? 0;
  const requiredRemaining = items?.filter((i: any) => i.is_required && !i.is_completed).length ?? 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Progress summary */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-primary" />
              צ׳קליסט לפני חתימה
            </h3>
            <Badge variant="outline" className={`text-xs ${percent >= 100 ? "text-success border-success/30" : percent >= 50 ? "text-primary border-primary/30" : "text-warning border-warning/30"}`}>
              {completed} מתוך {total} הושלמו
            </Badge>
          </div>
          <Progress value={percent} className="h-2" />
          {requiredRemaining > 0 && (
            <p className="text-xs text-warning">
              נותרו {requiredRemaining} פריטים קריטיים לפני חתימה
            </p>
          )}
          {requiredRemaining === 0 && total > 0 && (
            <p className="text-xs text-success">כל הפריטים הקריטיים הושלמו ✓</p>
          )}
        </CardContent>
      </Card>

      {/* Checklist items */}
      <div className="space-y-1.5">
        {items?.map((item: any) => (
          <Card key={item.id} className={item.is_completed ? "opacity-70" : ""}>
            <CardContent className="p-3">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={item.is_completed}
                  onCheckedChange={() => toggleItem(item)}
                  className="mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm ${item.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                      {item.item_title_he}
                    </span>
                    {item.is_required && !item.is_completed && (
                      <Badge variant="outline" className="text-[10px] text-destructive border-destructive/30 px-1">חובה</Badge>
                    )}
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center gap-1 mt-0.5">
                    <button
                      onClick={() => setExpandedNotes(expandedNotes === item.id ? null : item.id)}
                      className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-0.5"
                    >
                      {expandedNotes === item.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      {item.notes ? "הערה" : "הוסף הערה"}
                    </button>
                    {!item.is_completed && (
                      <button
                        onClick={() => createReminder(item)}
                        className="text-xs text-muted-foreground hover:text-primary flex items-center gap-0.5 mr-2"
                        title="צור תזכורת"
                      >
                        <Bell className="w-3 h-3" />
                        תזכורת
                      </button>
                    )}
                  </div>

                  {expandedNotes === item.id && (
                    <Input
                      className="mt-1.5 text-xs h-8"
                      placeholder="הערה..."
                      defaultValue={item.notes || ""}
                      onBlur={(e) => updateNotes(item.id, e.target.value)}
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PropertyBeforeSigningTab;

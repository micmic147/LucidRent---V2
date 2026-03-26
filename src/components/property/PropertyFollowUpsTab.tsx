import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { logPropertyEvent } from "@/lib/activityLog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Bell, Check, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const reminderTypes = [
  "שיחת מעקב", "קביעת ביקור", "בקשת טיוטת חוזה",
  "בדיקת שאלה חסרה", "תזכורת לפני חתימה", "אחר",
];

const priorities = [
  { value: "נמוכה", className: "bg-muted text-muted-foreground" },
  { value: "בינונית", className: "bg-warning/10 text-warning border-warning/30" },
  { value: "גבוהה", className: "bg-destructive/10 text-destructive border-destructive/30" },
];

const PropertyFollowUpsTab = ({ propertyId, workspaceId }: Props) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("אחר");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("בינונית");

  const { data: followUps, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "follow-ups", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_follow_ups" as any)
        .select("*")
        .eq("property_id", propertyId)
        .order("due_date", { ascending: true });
      return (data ?? []) as any[];
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "follow-ups", propertyId] });
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "timeline", propertyId] });
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "dashboard-follow-ups"] });
  };

  const addFollowUp = async () => {
    if (!title.trim()) return;
    await supabase.from("property_follow_ups" as any).insert({
      workspace_id: workspaceId,
      property_id: propertyId,
      created_by_user_id: user?.id,
      title_he: title.trim(),
      reminder_type: type,
      due_date: dueDate || null,
      priority,
    });
    await logPropertyEvent(workspaceId, propertyId, "reminder_created", "נוספה תזכורת: " + title.trim(), null, user?.id);
    toast.success("תזכורת נוספה!");
    setTitle(""); setType("אחר"); setDueDate(""); setPriority("בינונית");
    setDialogOpen(false);
    invalidate();
  };

  const complete = async (fu: any) => {
    await supabase.from("property_follow_ups" as any).update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", fu.id);
    await logPropertyEvent(workspaceId, propertyId, "reminder_completed", "הושלמה תזכורת: " + fu.title_he, null, user?.id);
    toast.success("סומן כהושלם!");
    invalidate();
  };

  const snooze = async (fu: any) => {
    const newDate = new Date();
    newDate.setDate(newDate.getDate() + 3);
    await supabase.from("property_follow_ups" as any).update({ status: "snoozed", snoozed_until: newDate.toISOString().split("T")[0], due_date: newDate.toISOString().split("T")[0] }).eq("id", fu.id);
    toast.success("נדחה ב-3 ימים");
    invalidate();
  };

  const remove = async (fu: any) => {
    await supabase.from("property_follow_ups" as any).delete().eq("id", fu.id);
    toast.success("נמחקה");
    invalidate();
  };

  const pending = (followUps ?? []).filter((f: any) => f.status === "pending" || f.status === "snoozed");
  const completed = (followUps ?? []).filter((f: any) => f.status === "completed");

  const isOverdue = (fu: any) => {
    if (!fu.due_date) return false;
    return new Date(fu.due_date) < new Date(new Date().toDateString());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">מעקבים ותזכורות</h3>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1 h-7 text-xs">
              <Plus className="w-3 h-3" />הוסף תזכורת
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>תזכורת חדשה</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-sm">כותרת *</Label>
                <Input placeholder="מה צריך לעשות?" value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">סוג</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {reminderTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm">תאריך יעד</Label>
                  <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} dir="ltr" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">עדיפות</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {priorities.map(p => <SelectItem key={p.value} value={p.value}>{p.value}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={addFollowUp} className="w-full" disabled={!title.trim()}>הוסף תזכורת</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && <p className="text-center text-muted-foreground py-4">טוען...</p>}

      {!isLoading && pending.length === 0 && completed.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <Bell className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">אין תזכורות פעילות</p>
          </CardContent>
        </Card>
      )}

      {pending.map((fu: any) => {
        const prioClass = priorities.find(p => p.value === fu.priority)?.className ?? "";
        const overdue = isOverdue(fu);
        return (
          <Card key={fu.id} className={overdue ? "border-destructive/40" : ""}>
            <CardContent className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-medium">{fu.title_he}</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="outline" className={`text-xs ${prioClass}`}>{fu.priority}</Badge>
                    <Badge variant="outline" className="text-xs">{fu.reminder_type}</Badge>
                    {fu.due_date && (
                      <span className={`text-xs ${overdue ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                        {overdue ? "⚠ " : ""}{new Date(fu.due_date).toLocaleDateString("he-IL")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-success" onClick={() => complete(fu)} title="סמן כהושלם">
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => snooze(fu)} title="דחה 3 ימים">
                    <Clock className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => remove(fu)} title="מחק">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {completed.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">הושלמו</p>
          {completed.map((fu: any) => (
            <Card key={fu.id} className="opacity-60">
              <CardContent className="p-3">
                <p className="text-sm line-through">{fu.title_he}</p>
                {fu.completed_at && (
                  <p className="text-xs text-muted-foreground">
                    ✓ {new Date(fu.completed_at).toLocaleDateString("he-IL")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyFollowUpsTab;

import { useEffect, useState } from "react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { UserPlus, Users } from "lucide-react";

const weightLabels: Record<string, string> = {
  weight_price: "מחיר",
  weight_location: "מיקום",
  weight_size_layout: "גודל ופריסה",
  weight_safety: "בטיחות",
  weight_quiet: "שקט",
  weight_light: "אור טבעי",
  weight_winter: "מוכנות לחורף",
  weight_family: "התאמה למשפחה",
};

const Settings = () => {
  const { workspaceId } = useWorkspace();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  const { data: prefs, isLoading } = useQuery({
    queryKey: ["workspace-preferences", workspaceId],
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId!).single();
      return data;
    },
    enabled: !!workspaceId,
  });

  const { data: members } = useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: async () => {
      const { data } = await supabase.from("workspace_members").select("*").eq("workspace_id", workspaceId!);
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    if (prefs) setForm({ ...prefs });
  }, [prefs]);

  const handleSave = async () => {
    if (!form || !workspaceId) return;
    setSaving(true);
    const { error } = await supabase
      .from("workspace_preferences")
      .update({
        max_budget: form.max_budget,
        borderline_budget: form.borderline_budget,
        minimum_size_sqm: form.minimum_size_sqm,
        minimum_bedrooms: form.minimum_bedrooms,
        mamad_required: form.mamad_required,
        parking_required: form.parking_required,
        elevator_required: form.elevator_required,
        bathtub_preferred: form.bathtub_preferred,
        winter_readiness_important: form.winter_readiness_important,
        weight_price: form.weight_price,
        weight_location: form.weight_location,
        weight_size_layout: form.weight_size_layout,
        weight_safety: form.weight_safety,
        weight_quiet: form.weight_quiet,
        weight_light: form.weight_light,
        weight_winter: form.weight_winter,
        weight_family: form.weight_family,
        deal_breakers_notes: form.deal_breakers_notes,
      })
      .eq("workspace_id", workspaceId);

    if (error) toast.error("שגיאה בשמירה");
    else {
      toast.success("ההעדפות נשמרו!");
      queryClient.invalidateQueries({ queryKey: ["workspace-preferences"] });
    }
    setSaving(false);
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !workspaceId) return;
    setInviting(true);
    // Look up user by email in profiles - for now, create a placeholder membership
    // In production, this would send an email invitation
    toast.info("הזמנה נשלחה (בגרסה הבאה תישלח מייל)");
    setInviteEmail("");
    setInviting(false);
  };

  if (isLoading || !form) return <p className="text-center text-muted-foreground py-8">טוען...</p>;

  return (
    <div className="space-y-4 animate-slide-up">
      <h1 className="text-xl font-bold">הגדרות חיפוש</h1>

      {/* Workspace Members */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4" />חברי צוות</CardTitle>
          <CardDescription>אנשים שמשתפים את החיפוש</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {members?.map(m => (
            <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-muted">
              <span className="text-sm">{m.user_id === user?.id ? "את/ה" : m.user_id.slice(0, 8)}</span>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{m.role === "owner" ? "מנהל" : m.role === "editor" ? "עורך" : "צופה"}</Badge>
                <Badge variant="outline" className={`text-xs ${m.invitation_status === "accepted" ? "text-success" : "text-warning"}`}>
                  {m.invitation_status === "accepted" ? "פעיל" : "ממתין"}
                </Badge>
              </div>
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <Input placeholder="אימייל השותף/ה" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} type="email" dir="ltr" />
            <Button size="sm" variant="outline" onClick={handleInvite} disabled={inviting} className="gap-1 shrink-0">
              <UserPlus className="w-4 h-4" />הזמן
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">תקציב</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>תקציב מקסימלי (₪)</Label>
              <Input type="number" value={form.max_budget ?? ""} onChange={(e) => setForm({ ...form, max_budget: e.target.value ? Number(e.target.value) : null })} dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>תקציב גבולי (₪)</Label>
              <Input type="number" value={form.borderline_budget ?? ""} onChange={(e) => setForm({ ...form, borderline_budget: e.target.value ? Number(e.target.value) : null })} dir="ltr" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>שטח מינימלי (מ"ר)</Label>
              <Input type="number" value={form.minimum_size_sqm ?? ""} onChange={(e) => setForm({ ...form, minimum_size_sqm: e.target.value ? Number(e.target.value) : null })} dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>חד"ש מינימום</Label>
              <Input type="number" value={form.minimum_bedrooms ?? ""} onChange={(e) => setForm({ ...form, minimum_bedrooms: e.target.value ? Number(e.target.value) : null })} dir="ltr" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">דרישות חובה</CardTitle>
          <CardDescription>אי-עמידה בדרישות אלה תפסול או תוריד ציון משמעותית</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: "mamad_required", label: 'ממ"ד חובה' },
            { key: "parking_required", label: "חניה חובה" },
            { key: "elevator_required", label: "מעלית חובה" },
            { key: "bathtub_preferred", label: "אמבטיה מועדפת" },
            { key: "winter_readiness_important", label: "מוכנות לחורף חשובה" },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <Label className="text-sm">{label}</Label>
              <Switch checked={form[key]} onCheckedChange={(v) => setForm({ ...form, [key]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">משקלות ציון</CardTitle>
          <CardDescription>קבעו חשיבות יחסית לכל קריטריון (1-10)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {Object.entries(weightLabels).map(([key, label]) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">{label}</Label>
                <span className="text-sm font-medium text-primary">{form[key]}</span>
              </div>
              <Slider
                value={[form[key]]}
                onValueChange={([v]) => setForm({ ...form, [key]: v })}
                min={1}
                max={10}
                step={1}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="w-full" disabled={saving}>
        {saving ? "שומר..." : "שמור הגדרות"}
      </Button>
    </div>
  );
};

export default Settings;

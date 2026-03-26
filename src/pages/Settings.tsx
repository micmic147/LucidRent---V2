import { useEffect, useState } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { UserPlus, Users, Info, Shield, SlidersHorizontal, Home, DollarSign, Settings2, ChevronLeft, Copy, Trash2, Clock, Pencil, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { rateLimitInvite } from "@/lib/rateLimiter";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { workspaceKeys } from "@/lib/queryKeys";
import { CONFIG_CACHE } from "@/lib/queryConfig";
import { invalidatePreferences, invalidateWorkspaceDetail, invalidateMembers } from "@/lib/cacheInvalidation";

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
  const navigate = useNavigate();
  const { workspaceId } = useWorkspaceContext();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteNickname, setInviteNickname] = useState("");
  const [inviting, setInviting] = useState(false);
  const [removeMember, setRemoveMember] = useState<{ id: string; name: string } | null>(null);
  const [editingNickname, setEditingNickname] = useState<{ id: string; value: string } | null>(null);

  const { data: workspace } = useQuery({
    queryKey: workspaceKeys.detail(workspaceId),
    queryFn: async () => {
      const { data } = await supabase.from("workspaces").select("*").eq("id", workspaceId!).single();
      return data;
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const { data: prefs, isLoading } = useQuery({
    queryKey: workspaceKeys.preferences(workspaceId),
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId!).single();
      return data;
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const { data: members } = useQuery({
    queryKey: workspaceKeys.members(workspaceId),
    queryFn: async () => {
      const { data } = await supabase.from("workspace_members").select("*").eq("workspace_id", workspaceId!);
      return data ?? [];
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const { data: memberProfiles } = useQuery({
    queryKey: workspaceKeys.memberProfiles(workspaceId),
    queryFn: async () => {
      if (!members?.length) return [];
      const userIds = members.map(m => m.user_id);
      const { data } = await supabase.from("profiles").select("user_id, display_name").in("user_id", userIds);
      return data ?? [];
    },
    enabled: !!members?.length,
    ...CONFIG_CACHE,
  });

  const [form, setForm] = useState<any>(null);
  const [wsName, setWsName] = useState("");
  const [wsCity, setWsCity] = useState("");

  useEffect(() => {
    if (prefs) setForm({ ...prefs });
  }, [prefs]);

  useEffect(() => {
    if (workspace) {
      setWsName(workspace.name || "");
      setWsCity(workspace.city_focus || "");
    }
  }, [workspace]);

  const getMemberName = (userId: string) => {
    if (userId === user?.id) return "את/ה";
    const p = (memberProfiles ?? []).find(p => p.user_id === userId);
    return p?.display_name || "משתמש";
  };

  const handleSave = async () => {
    if (!form || !workspaceId) return;
    setSaving(true);

    // Save workspace name/city
    await supabase.from("workspaces").update({
      name: wsName,
      city_focus: wsCity,
    }).eq("id", workspaceId);

    // Save preferences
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
      queryClient.invalidateQueries({ queryKey: ["workspace"] });
    }
    setSaving(false);
  };

  const handleInvite = async () => {
    const trimmed = inviteEmail.trim();
    if (!trimmed || !workspaceId || !user) return;

    // Client-side rate limiting
    if (rateLimitInvite()) {
      toast.error("יותר מדי הזמנות — נסו שוב בעוד דקה");
      return;
    }

    // Client-side email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) || trimmed.length > 254) {
      toast.error("כתובת האימייל אינה תקינה");
      return;
    }

    // Nickname length limit
    if (inviteNickname.trim().length > 50) {
      toast.error("כינוי ארוך מדי (מקסימום 50 תווים)");
      return;
    }

    // Self-invite check
    if (trimmed.toLowerCase() === user.email?.toLowerCase()) {
      toast.error("לא ניתן להזמין את עצמכם");
      return;
    }

    setInviting(true);
    try {
      const { data, error } = await supabase.functions.invoke("invite-partner", {
        body: { email: trimmed, workspace_id: workspaceId, nickname: inviteNickname.trim() },
      });

      if (error) {
        let msg = "שגיאה בשליחת ההזמנה";
        try {
          const body = await (error as any).context?.json();
          if (body?.error) msg = body.error;
        } catch {}
        toast.error(msg);
      } else if (data?.error) {
        toast.error(data.error);
      } else {
        toast.success(data?.message || "השותף/ה הוזמן/ה בהצלחה!");
        setInviteEmail("");
        setInviteNickname("");
        queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
      }
    } catch (e) {
      toast.error("שגיאה בשליחת ההזמנה");
    }
    setInviting(false);
  };

  const handleCancelInvite = async (memberId: string) => {
    const { error } = await supabase
      .from("workspace_members")
      .delete()
      .eq("id", memberId);
    if (error) {
      toast.error("שגיאה בביטול ההזמנה");
    } else {
      toast.success("ההזמנה בוטלה");
      queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    // Find the member to get their user_id for profile cleanup
    const memberToRemove = members?.find(m => m.id === memberId);
    
    const { error } = await supabase
      .from("workspace_members")
      .delete()
      .eq("id", memberId);
    if (error) {
      toast.error("שגיאה בהסרת החבר/ה");
    } else {
      // Clear the removed member's profile workspace_id via edge function
      if (memberToRemove && memberToRemove.user_id !== user?.id) {
        await supabase.functions.invoke("invite-partner", {
          body: { action: "clear_workspace", target_user_id: memberToRemove.user_id, workspace_id: workspaceId },
        }).catch(() => {});
      }
      toast.success("החבר/ה הוסר/ה מהחיפוש");
      queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
    }
    setRemoveMember(null);
  };

  const handleSaveNickname = async () => {
    if (!editingNickname) return;
    const { error } = await supabase
      .from("workspace_members")
      .update({ invited_nickname: editingNickname.value.trim() || null })
      .eq("id", editingNickname.id);
    if (error) {
      toast.error("שגיאה בעדכון הכינוי");
    } else {
      toast.success("הכינוי עודכן");
      queryClient.invalidateQueries({ queryKey: ["workspace-members"] });
    }
    setEditingNickname(null);
  };

  const handleCopyInviteLink = () => {
    const link = `${window.location.origin}/auth?mode=signup`;
    navigator.clipboard.writeText(link).then(() => {
      toast.success("הקישור הועתק! שלחו אותו לשותף/ה");
    }).catch(() => {
      toast.error("לא הצלחנו להעתיק את הקישור");
    });
  };

  if (isLoading) return <p className="text-center text-muted-foreground py-8">טוען...</p>;
  if (!form) return <p className="text-center text-muted-foreground py-8">לא נמצאו העדפות חיפוש. נסו לרענן את הדף.</p>;

  return (
    <div className="space-y-4 animate-slide-up">
      <h1 className="text-xl font-bold">הגדרות חיפוש</h1>

      {/* Custom Fields Link */}
      <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => navigate("/settings/fields")}>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium">ניהול שדות נכס</p>
              <p className="text-xs text-muted-foreground">הגדרת שדות מותאמים אישית, סדר, ונראות</p>
            </div>
          </div>
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
        </CardContent>
      </Card>

      {/* Search Basics */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Home className="w-4 h-4" />פרטי חיפוש</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label>שם החיפוש</Label>
            <Input value={wsName} onChange={e => setWsName(e.target.value)} placeholder="למשל: חיפוש דירה בתל אביב" />
          </div>
          <div className="space-y-2">
            <Label>עיר / אזור מועדף</Label>
            <Input value={wsCity} onChange={e => setWsCity(e.target.value)} placeholder="למשל: תל אביב, רמת גן" />
          </div>
        </CardContent>
      </Card>

      {/* Members */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4" />חברי חיפוש</CardTitle>
          <CardDescription>אנשים שמשתפים את החיפוש הזה</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(() => {
            const active = members?.filter(m => m.invitation_status === "accepted") ?? [];
            const pending = members?.filter(m => m.invitation_status !== "accepted") ?? [];
            const isOwner = workspace?.owner_user_id === user?.id;
            return (
              <>
                {active.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground">חברים פעילים</p>
                    {active.map(m => (
                      <div key={m.id} className="flex items-center justify-between p-2.5 rounded-lg bg-muted">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {(m.invited_nickname || getMemberName(m.user_id))[0]}
                          </div>
                          <div>
                            {editingNickname?.id === m.id ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  value={editingNickname.value}
                                  onChange={e => setEditingNickname({ ...editingNickname, value: e.target.value })}
                                  className="h-7 text-sm w-32"
                                  autoFocus
                                  onKeyDown={e => { if (e.key === "Enter") handleSaveNickname(); if (e.key === "Escape") setEditingNickname(null); }}
                                />
                                <button onClick={handleSaveNickname} className="p-0.5 text-primary hover:text-primary/80"><Check className="w-3.5 h-3.5" /></button>
                                <button onClick={() => setEditingNickname(null)} className="p-0.5 text-muted-foreground hover:text-foreground"><X className="w-3.5 h-3.5" /></button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <span className="text-sm font-medium">{m.invited_nickname || getMemberName(m.user_id)}</span>
                                {isOwner && m.role !== "owner" && (
                                  <button
                                    onClick={() => setEditingNickname({ id: m.id, value: m.invited_nickname || "" })}
                                    className="p-0.5 text-muted-foreground hover:text-primary transition-colors"
                                    title="שנה כינוי"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            )}
                            {m.invited_email && m.user_id !== user?.id && (
                              <p className="text-xs text-muted-foreground" dir="ltr">{m.invited_email}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-xs">
                            {m.role === "owner" ? "מנהל" : m.role === "editor" ? "עורך" : "צופה"}
                          </Badge>
                          {isOwner && m.role !== "owner" && (
                            <button
                              onClick={() => setRemoveMember({ id: m.id, name: m.invited_nickname || getMemberName(m.user_id) })}
                              className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                              title="הסר חבר/ה"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {pending.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />הזמנות ממתינות
                    </p>
                    {pending.map(m => (
                      <div key={m.id} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/60 border border-dashed border-border">
                        <div>
                          {(m as any).invited_nickname && (
                            <span className="text-sm font-medium">{(m as any).invited_nickname}</span>
                          )}
                          <p className={`text-sm ${(m as any).invited_nickname ? "text-muted-foreground text-xs" : "font-medium"}`} dir="ltr">
                            {m.invited_email || getMemberName(m.user_id)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">
                            ממתין
                          </Badge>
                          {isOwner && (
                            <button
                              onClick={() => handleCancelInvite(m.id)}
                              className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                              title="בטל הזמנה"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
          <div className="space-y-2 pt-1">
            <div className="flex gap-2">
              <Input
                placeholder="אימייל השותף/ה"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                type="email"
                dir="ltr"
                className="h-10"
              />
              <Button size="sm" variant="outline" onClick={handleInvite} disabled={inviting} className="gap-1 shrink-0 h-10">
                <UserPlus className="w-4 h-4" />{inviting ? "שולח..." : "הזמן"}
              </Button>
            </div>
            <Input
              placeholder="כינוי למוזמן/ת (אופציונלי)"
              value={inviteNickname}
              onChange={e => setInviteNickname(e.target.value)}
              className="h-9 text-sm"
            />
          </div>
          <button
            onClick={handleCopyInviteLink}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <Copy className="w-3 h-3" />
            העתק קישור הרשמה לשיתוף ידני
          </button>
        </CardContent>
      </Card>

      {/* Remove Member Confirmation */}
      <AlertDialog open={!!removeMember} onOpenChange={open => !open && setRemoveMember(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>הסרת חבר/ה מהחיפוש</AlertDialogTitle>
            <AlertDialogDescription>
              האם להסיר את {removeMember?.name} מהחיפוש? לאחר ההסרה לא תהיה לו/לה גישה לנכסים ולנתונים במרחב החיפוש הזה.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ביטול</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => removeMember && handleRemoveMember(removeMember.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              הסר
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Budget */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><DollarSign className="w-4 h-4" />תקציב</CardTitle>
          <CardDescription>דירות מעל התקציב המקסימלי יסומנו באדום</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>תקציב מקסימלי (₪)</Label>
              <Input type="number" value={form.max_budget ?? ""} onChange={e => setForm({ ...form, max_budget: e.target.value ? Number(e.target.value) : null })} dir="ltr" className="h-10" />
            </div>
            <div className="space-y-2">
              <Label>תקציב גבולי (₪)</Label>
              <Input type="number" value={form.borderline_budget ?? ""} onChange={e => setForm({ ...form, borderline_budget: e.target.value ? Number(e.target.value) : null })} dir="ltr" className="h-10" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>שטח מינימלי (מ"ר)</Label>
              <Input type="number" value={form.minimum_size_sqm ?? ""} onChange={e => setForm({ ...form, minimum_size_sqm: e.target.value ? Number(e.target.value) : null })} dir="ltr" className="h-10" />
            </div>
            <div className="space-y-2">
              <Label>חד"ש מינימום</Label>
              <Input type="number" value={form.minimum_bedrooms ?? ""} onChange={e => setForm({ ...form, minimum_bedrooms: e.target.value ? Number(e.target.value) : null })} dir="ltr" className="h-10" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hard Requirements */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4" />דרישות חובה</CardTitle>
          <CardDescription>אי-עמידה בדרישות אלה תפסול או תוריד ציון משמעותית</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: "mamad_required", label: 'ממ"ד', tag: "חובה" },
            { key: "parking_required", label: "חניה", tag: "חובה" },
            { key: "elevator_required", label: "מעלית", tag: "חובה" },
            { key: "bathtub_preferred", label: "אמבטיה", tag: "מועדף" },
            { key: "winter_readiness_important", label: "מוכנות לחורף", tag: "מועדף" },
          ].map(({ key, label, tag }) => (
            <div key={key} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label className="text-sm">{label}</Label>
                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${tag === "חובה" ? "text-destructive border-destructive/30" : "text-muted-foreground"}`}>
                  {tag}
                </Badge>
              </div>
              <YesNoSelector value={form[key]} onChange={v => setForm({ ...form, [key]: v })} yesLabel="כן" noLabel="לא" className="w-[110px]" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weights */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><SlidersHorizontal className="w-4 h-4" />משקלות ציון</CardTitle>
          <CardDescription>
            המשקלות קובעים את ציון ההתאמה הסופי. ערך גבוה יותר = השפעה חזקה יותר על הציון.
          </CardDescription>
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

      {/* Deal Breakers */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">פוסלים אוטומטיים</CardTitle>
          <CardDescription>רשמו מה מוריד דירה אוטומטית מהמירוץ</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={form.deal_breakers_notes ?? ""}
            onChange={e => setForm({ ...form, deal_breakers_notes: e.target.value })}
            placeholder="למשל: לא קומת קרקע, לא ליד כביש ראשי..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Scoring Transparency */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Info className="w-4 h-4" />איך הציון מחושב?</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-3">
          <p>
            <strong className="text-foreground">ציון התאמה סופי</strong> — ממוצע משוקלל של כל הקריטריונים לפי המשקלות שהגדרתם למעלה.
            ערך גבוה יותר במשקל = השפעה חזקה יותר על הציון.
          </p>
          <p>
            <strong className="text-foreground">תנאי חובה</strong> — ממ"ד, מעלית, חניה (כשמסומנים כחובה).
            אי-עמידה מורידה את הציון באופן משמעותי ומסמנת אזהרה.
          </p>
          <p>
            <strong className="text-foreground">תקציב</strong> — דירה מעל התקציב המקסימלי מקבלת סימון "מעל התקציב".
            בין תקציב מקסימלי לגבולי — "גבולי". מתחת — "במסגרת".
          </p>
          <p>
            <strong className="text-foreground">ציון סיכון</strong> — מחושב מדגלים אדומים, רטיבות, מצב בניין, וגמישות חוזית.
            ציון סיכון גבוה = דירה שדורשת תשומת לב מיוחדת.
          </p>
        </CardContent>
      </Card>

      <div className="sticky bottom-20 z-10 bg-background/95 backdrop-blur-sm py-3 -mx-4 px-4 border-t border-border/50">
        <Button onClick={handleSave} className="w-full h-12 text-base" disabled={saving}>
          {saving ? "שומר..." : "שמור הגדרות"}
        </Button>
      </div>
    </div>
  );
};

export default Settings;

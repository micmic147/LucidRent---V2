import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { toast } from "sonner";
import {
  MapPin, DollarSign, Shield, ArrowLeft, ArrowRight, Plus, LayoutDashboard,
  Rocket, BarChart3, AlertTriangle, ListChecks
} from "lucide-react";
import logo from "@/assets/logo-2.png";

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  // Step 0 fields
  const [displayName, setDisplayName] = useState("");
  const [city, setCity] = useState("");
  const [minBudget, setMinBudget] = useState<number | null>(null);
  const [maxBudget, setMaxBudget] = useState<number | null>(null);

  // Step 2 fields
  const [mamadRequired, setMamadRequired] = useState<boolean | null>(null);
  const [parkingRequired, setParkingRequired] = useState<boolean | null>(null);
  const [elevatorRequired, setElevatorRequired] = useState<boolean | null>(null);
  const [minBedrooms, setMinBedrooms] = useState<string>("");
  const [extraNotes, setExtraNotes] = useState("");

  const fetchWorkspaceId = useCallback(async (): Promise<string | null> => {
    if (!user) return null;

    // Try profile first
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("workspace_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileErr) console.error("Profile fetch error:", profileErr);
    if (profile?.workspace_id) return profile.workspace_id;

    // Fallback: call ensure_current_user_workspace RPC
    const { data: rpcData, error: rpcErr } = await supabase.rpc(
      "ensure_current_user_workspace" as any
    );
    if (rpcErr) console.error("RPC ensure workspace error:", rpcErr);
    return (rpcData as string) || null;
  }, [user]);

  // Load onboarding step + workspace_id on mount with retry
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("onboarding_step, workspace_id, display_name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileErr) console.error("Load profile error:", profileErr);

      if (cancelled) return;

      // Pre-fill display name from profile or auth metadata
      const existingName = profile?.display_name || user.user_metadata?.display_name || "";
      if (existingName) setDisplayName(existingName);

      if (profile?.onboarding_step === "completed") {
        navigate("/", { replace: true });
        return;
      }
      if (profile?.onboarding_step === "setup") {
        setStep(2);
      }

      // Get workspace_id with retry
      let wsId = profile?.workspace_id || null;
      if (!wsId) {
        for (let attempt = 0; attempt < 3; attempt++) {
          if (cancelled) return;
          await delay(1000);
          wsId = await fetchWorkspaceId();
          if (wsId) break;
        }
      }

      if (cancelled) return;
      setWorkspaceId(wsId);
      if (!wsId) console.warn("Workspace ID still null after retries");
      setLoading(false);
    };

    load();
    return () => { cancelled = true; };
  }, [user, navigate, fetchWorkspaceId]);

  const handleStep1Next = async () => {
    if (!workspaceId) {
      // Last-resort retry
      const wsId = await fetchWorkspaceId();
      if (wsId) {
        setWorkspaceId(wsId);
      } else {
        toast.error("שגיאה — לא נמצא מרחב חיפוש. נסו לרענן את הדף.");
        return;
      }
    }

    const wsId = workspaceId || (await fetchWorkspaceId());
    if (!wsId) {
      toast.error("שגיאה — לא נמצא מרחב חיפוש. נסו לרענן את הדף.");
      return;
    }

    setSaving(true);
    try {
      // Save display name to profile
      if (displayName.trim()) {
        const { error: nameErr } = await supabase
          .from("profiles")
          .update({ display_name: displayName.trim() })
          .eq("user_id", user!.id);
        if (nameErr) console.error("Save name error:", nameErr);
      }

      // Save city to workspace
      if (city.trim()) {
        const { error: cityErr } = await supabase
          .from("workspaces")
          .update({ city_focus: city.trim() })
          .eq("id", wsId);
        if (cityErr) console.error("Save city error:", cityErr);
      }

      // Save budgets to workspace_preferences
      const { error: budgetErr } = await supabase
        .from("workspace_preferences")
        .update({
          borderline_budget: minBudget,
          max_budget: maxBudget,
        })
        .eq("workspace_id", wsId);
      if (budgetErr) console.error("Save budget error:", budgetErr);

      setStep(1);
    } catch (e) {
      console.error("Step 1 save error:", e);
      toast.error("שגיאה בשמירת הנתונים");
    }
    setSaving(false);
  };

  const handleStep2Save = async () => {
    const wsId = workspaceId || (await fetchWorkspaceId());
    if (!wsId) {
      toast.error("שגיאה — לא נמצא מרחב חיפוש. נסו לרענן את הדף.");
      return;
    }

    setSaving(true);
    try {
      const { error: prefErr } = await supabase
        .from("workspace_preferences")
        .update({
          mamad_required: mamadRequired ?? false,
          parking_required: parkingRequired ?? false,
          elevator_required: elevatorRequired ?? false,
          minimum_bedrooms: minBedrooms ? Number(minBedrooms) : null,
          deal_breakers_notes: extraNotes.trim() || null,
        })
        .eq("workspace_id", wsId);

      if (prefErr) {
        console.error("Save preferences error:", prefErr);
        toast.error("שגיאה בשמירת ההעדפות");
        setSaving(false);
        return;
      }

      // Update onboarding_step to 'setup'
      const { error: stepErr } = await supabase
        .from("profiles")
        .update({ onboarding_step: "setup" } as any)
        .eq("user_id", user!.id);
      if (stepErr) console.error("Update onboarding step error:", stepErr);

      setStep(2);
    } catch (e) {
      console.error("Step 2 save error:", e);
      toast.error("שגיאה בשמירת ההעדפות");
    }
    setSaving(false);
  };

  const handleComplete = async (destination: string) => {
    const { error } = await supabase
      .from("profiles")
      .update({ onboarding_step: "completed" } as any)
      .eq("user_id", user!.id);
    if (error) console.error("Complete onboarding error:", error);
    navigate(destination, { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">טוען...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative" dir="rtl">
      <div className="absolute inset-0 bg-gradient-to-bl from-primary/6 via-background to-primary/3" />

      <div className="relative z-10 max-w-lg mx-auto px-4 py-8 min-h-screen flex flex-col">
        {/* Logo */}
        <div className="text-center mb-6">
          <img src={logo} alt="LucidRent" className="h-12 w-auto mx-auto" />
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? "w-8 bg-primary" : i < step ? "w-2 bg-primary/50" : "w-2 bg-muted-foreground/25"
              }`}
            />
          ))}
        </div>

        {/* Step content */}
        <div className="flex-1 flex flex-col">
          {step === 0 && (
            <Card className="animate-slide-up shadow-elevated border-border/50">
              <CardContent className="p-6 space-y-5">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">פרטי חיפוש בסיסיים</h2>
                  <p className="text-sm text-muted-foreground">ספרו לנו קצת על מה שאתם מחפשים</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>השם שלך</Label>
                    <Input
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="למשל: ישראל ישראלי"
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>עיר / אזור מועדף</Label>
                    <Input
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder="למשל: תל אביב, רמת גן"
                      className="h-11"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5" />תקציב מינימום (₪)
                      </Label>
                      <Input
                        type="number"
                        value={minBudget ?? ""}
                        onChange={e => setMinBudget(e.target.value ? Number(e.target.value) : null)}
                        placeholder="3,000"
                        dir="ltr"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5" />תקציב מקסימום (₪)
                      </Label>
                      <Input
                        type="number"
                        value={maxBudget ?? ""}
                        onChange={e => setMaxBudget(e.target.value ? Number(e.target.value) : null)}
                        placeholder="6,000"
                        dir="ltr"
                        className="h-11"
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={handleStep1Next} className="w-full h-11 text-base gap-2" disabled={saving}>
                  {saving ? "שומר..." : "המשך"}
                  {!saving && <ArrowLeft className="w-4 h-4" />}
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 1 && (
            <Card className="animate-slide-up shadow-elevated border-border/50">
              <CardContent className="p-6 space-y-5">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">דרישות חשובות</h2>
                  <p className="text-sm text-muted-foreground">מה חשוב לכם בדירה?</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">ממ״ד חובה</Label>
                    <YesNoSelector value={mamadRequired} onChange={setMamadRequired} yesLabel="כן" noLabel="לא" className="w-[110px]" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">חניה חובה</Label>
                    <YesNoSelector value={parkingRequired} onChange={setParkingRequired} yesLabel="כן" noLabel="לא" className="w-[110px]" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">מעלית חובה</Label>
                    <YesNoSelector value={elevatorRequired} onChange={setElevatorRequired} yesLabel="כן" noLabel="לא" className="w-[110px]" />
                  </div>

                  <div className="space-y-2">
                    <Label>מינימום חדרי שינה</Label>
                    <Select value={minBedrooms} onValueChange={setMinBedrooms}>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="בחרו" />
                      </SelectTrigger>
                      <SelectContent>
                        {["1", "2", "3", "4", "5", "6"].map(n => (
                          <SelectItem key={n} value={n}>{n}+</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>משהו נוסף שחשוב לכם?</Label>
                    <Textarea
                      value={extraNotes}
                      onChange={e => setExtraNotes(e.target.value)}
                      placeholder="למשל: לא קומת קרקע, קרוב לגן ילדים..."
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(0)} className="h-11 gap-1.5">
                    <ArrowRight className="w-4 h-4" />
                    חזרה
                  </Button>
                  <Button onClick={handleStep2Save} className="flex-1 h-11 text-base gap-2" disabled={saving}>
                    {saving ? "שומר..." : "שמור והמשך"}
                    {!saving && <ArrowLeft className="w-4 h-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card className="animate-slide-up shadow-elevated border-border/50">
              <CardContent className="p-6 space-y-6">
                <div className="text-center space-y-3">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Rocket className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold">מעולה, אנחנו מוכנים!</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
                    LucidRent עוזרת לכם לרכז דירות, לנהל ביקורים, להשוות בין נכסים, לזהות סיכונים ולעקוב אחרי כל מה שחשוב בדרך להחלטה טובה יותר.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-sm font-semibold text-foreground">איך להתחיל:</p>
                  {[
                    { icon: Plus, text: "הוסיפו את הדירות שאתם בודקים" },
                    { icon: ListChecks, text: "מלאו פרטים, תעדו ביקורים ושאלות" },
                    { icon: BarChart3, text: "השתמשו בהשוואה כדי להבין מה מתאים" },
                    { icon: AlertTriangle, text: "עקבו אחרי דגלים אדומים וסיכונים" },
                  ].map(({ icon: Icon, text }, i) => (
                    <div key={i} className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
                      <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm text-foreground">{text}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 pt-2">
                  <p className="text-xs text-muted-foreground text-center">טיפ: מומלץ לעדכן כל דירה מיד אחרי שיחה או ביקור</p>
                  <Button onClick={() => handleComplete("/properties/new")} className="w-full h-11 gap-2">
                    <Plus className="w-4 h-4" />
                    הוספת נכס ראשון
                  </Button>
                  <Button onClick={() => handleComplete("/")} variant="outline" className="w-full h-11 gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    מעבר ללוח הבקרה
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;

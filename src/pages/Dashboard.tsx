import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Building2, AlertTriangle, DollarSign, Star, Calendar, ClipboardList } from "lucide-react";

const Dashboard = () => {
  const { user } = useAuth();
  const { workspaceId } = useWorkspace();
  const navigate = useNavigate();

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: properties } = useQuery({
    queryKey: ["properties", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("id, status, title, city, monthly_rent, final_match_score, red_flag_count, within_budget_status, last_activity_at, data_completion_percent, next_action, next_action_due_date")
        .eq("workspace_id", workspaceId!)
        .order("last_activity_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const { data: visits } = useQuery({
    queryKey: ["all-visits", workspaceId],
    queryFn: async () => {
      const { data } = await supabase.from("visits").select("property_id").eq("workspace_id", workspaceId!);
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const visitedPropertyIds = new Set((visits ?? []).map(v => v.property_id));
  const total = properties?.length ?? 0;
  const overBudget = properties?.filter(p => p.within_budget_status === "מעל התקציב").length ?? 0;
  const risky = properties?.filter(p => (p.red_flag_count ?? 0) > 0).length ?? 0;
  const noVisit = (properties ?? []).filter(p => !visitedPropertyIds.has(p.id) && p.status !== "נדחה").length;
  const lowData = (properties ?? []).filter(p => (p.data_completion_percent ?? 0) < 50 && p.status !== "נדחה").length;

  const topCandidates = (properties ?? [])
    .filter(p => p.final_match_score != null && p.status !== "נדחה")
    .sort((a, b) => (b.final_match_score ?? 0) - (a.final_match_score ?? 0))
    .slice(0, 3);

  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 86400000);
  const upcoming = (properties ?? []).filter(p => {
    if (!p.next_action_due_date) return false;
    const d = new Date(p.next_action_due_date);
    return d >= now && d <= nextWeek;
  });

  const recent = (properties ?? []).slice(0, 5);

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-foreground">שלום, {profile?.display_name || "משתמש"} 👋</h1>
        <p className="text-muted-foreground mt-1">בואו נמצא את הדירה המושלמת</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{total}</p>
              <p className="text-xs text-muted-foreground">נכסים במעקב</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{risky}</p>
              <p className="text-xs text-muted-foreground">עם דגלים אדומים</p>
            </div>
          </CardContent>
        </Card>
        {overBudget > 0 && (
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-lg font-bold">{overBudget}</p>
                <p className="text-xs text-muted-foreground">מעל התקציב</p>
              </div>
            </CardContent>
          </Card>
        )}
        {noVisit > 0 && (
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Calendar className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-bold">{noVisit}</p>
                <p className="text-xs text-muted-foreground">ללא ביקור</p>
              </div>
            </CardContent>
          </Card>
        )}
        {lowData > 0 && (
          <Card className="col-span-2">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-bold">{lowData} דירות חסרות מידע</p>
                <p className="text-xs text-muted-foreground">פחות מ-50% השלמת נתונים</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Button onClick={() => navigate("/properties/new")} className="w-full h-14 text-base gap-2" size="lg">
        <Plus className="w-5 h-5" />
        הוסיפו נכס חדש
      </Button>

      {/* Upcoming actions */}
      {upcoming.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground">📅 פעולות קרובות</h2>
          {upcoming.map(p => (
            <Card key={p.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/properties/${p.id}`)}>
              <CardContent className="p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.next_action}</p>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(p.next_action_due_date!).toLocaleDateString("he-IL")}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Top Candidates */}
      {topCandidates.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground flex items-center gap-1">
            <Star className="w-4 h-4" /> מועמדים מובילים
          </h2>
          {topCandidates.map((p) => (
            <Card key={p.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/properties/${p.id}`)}>
              <CardContent className="p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.city} · ₪{Number(p.monthly_rent ?? 0).toLocaleString()}</p>
                </div>
                <Badge variant="outline" className="font-bold text-primary">{Math.round(p.final_match_score!)}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Recent */}
      {recent.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground">פעילות אחרונה</h2>
          {recent.map((p) => (
            <div key={p.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer" onClick={() => navigate(`/properties/${p.id}`)}>
              <span className="text-sm truncate flex-1">{p.title}</span>
              <Badge variant="outline" className="text-xs">{p.status}</Badge>
            </div>
          ))}
        </div>
      )}

      {total === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <Building2 className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground font-medium">עדיין אין נכסים</p>
            <p className="text-sm text-muted-foreground/70 mt-1">התחילו להוסיף דירות שאתם בודקים</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;

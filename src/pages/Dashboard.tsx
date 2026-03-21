import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Plus, Building2, AlertTriangle, DollarSign, Star, Calendar,
  ClipboardList, TrendingUp, Eye, HelpCircle, Settings
} from "lucide-react";
import { allStatuses, budgetBadgeClass as budgetBadgeClassFn, budgetLabel as budgetLabelFn } from "@/lib/constants";

const Dashboard = () => {
  const { user } = useAuth();
  const { workspaceId } = useWorkspaceContext();
  const navigate = useNavigate();

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: properties, isLoading } = useQuery({
    queryKey: ["properties", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("id, status, title, city, neighborhood, monthly_rent, true_monthly_cost, final_match_score, red_flag_count, within_budget_status, last_activity_at, data_completion_percent, next_action, next_action_due_date, decision, address")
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

  if (isLoading) {
    return (
      <div className="space-y-5 animate-slide-up">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-3 text-center space-y-1.5">
              <Skeleton className="h-4 w-4 mx-auto" />
              <Skeleton className="h-6 w-8 mx-auto" />
              <Skeleton className="h-3 w-12 mx-auto" />
            </CardContent></Card>
          ))}
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}><CardContent className="p-3 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </CardContent></Card>
        ))}
      </div>
    );
  }

  const all = properties ?? [];
  const visitedIds = new Set((visits ?? []).map(v => v.property_id));
  const active = all.filter(p => p.status !== "נדחה");
  const total = all.length;
  const activeCount = active.length;
  const topScore = active.filter(p => (p.final_match_score ?? 0) >= 70).length;
  const overBudget = all.filter(p => p.within_budget_status === "מעל התקציב").length;
  const criticalFlags = all.filter(p => (p.red_flag_count ?? 0) > 0).length;
  const lowData = active.filter(p => (p.data_completion_percent ?? 0) < 50).length;

  const topCandidates = active
    .filter(p => p.final_match_score != null)
    .sort((a, b) => (b.final_match_score ?? 0) - (a.final_match_score ?? 0))
    .slice(0, 3);

  const now = new Date();
  const twoWeeksAgo = new Date(now.getTime() - 14 * 86400000);
  const nextWeek = new Date(now.getTime() + 7 * 86400000);

  // Attention needed
  const needsAttention = active.filter(p => {
    if (!visitedIds.has(p.id)) return true;
    if ((p.red_flag_count ?? 0) > 0) return true;
    if (!p.decision) return true;
    if ((p.data_completion_percent ?? 0) < 30) return true;
    if (p.last_activity_at && new Date(p.last_activity_at) < twoWeeksAgo) return true;
    return false;
  }).slice(0, 5);

  const getAttentionReason = (p: typeof all[0]): string => {
    if (!visitedIds.has(p.id)) return "ללא ביקור";
    if ((p.red_flag_count ?? 0) > 0) return `${p.red_flag_count} דגלים אדומים`;
    if (!p.decision) return "ללא החלטה";
    if ((p.data_completion_percent ?? 0) < 30) return "מידע חסר";
    return "לא עודכן";
  };

  // Upcoming actions
  const upcoming = active.filter(p => {
    if (!p.next_action_due_date) return false;
    const d = new Date(p.next_action_due_date);
    return d >= now && d <= nextWeek;
  });

  // Search health
  const costItems = active.filter(p => p.true_monthly_cost != null);
  const avgCost = costItems.length > 0
    ? costItems.reduce((s, p) => s + Number(p.true_monthly_cost), 0) / costItems.length
    : 0;
  const scoreItems = active.filter(p => p.final_match_score != null);
  const avgScore = scoreItems.length > 0
    ? scoreItems.reduce((s, p) => s + Number(p.final_match_score), 0) / scoreItems.length
    : 0;
  const withVisits = active.filter(p => visitedIds.has(p.id)).length;

  const recent = all.slice(0, 5);

  const budgetBadge = (status: string | null) => {
    const label = budgetLabelFn(status);
    if (!label) return null;
    return <Badge variant="outline" className={`${budgetBadgeClassFn(status)} text-xs`}>{label}</Badge>;
  };

  // Empty state
  if (total === 0) {
    return (
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">שלום, {profile?.display_name || "משתמש"} 👋</h1>
          <p className="text-muted-foreground mt-1">בואו נמצא את הדירה המושלמת</p>
        </div>
        <Card className="border-dashed border-2">
          <CardContent className="p-8 text-center space-y-4">
            <Building2 className="w-14 h-14 mx-auto text-muted-foreground/30" />
            <div>
              <p className="text-lg font-semibold text-foreground">עדיין לא הוספת נכסים ל־LucidRent</p>
              <p className="text-sm text-muted-foreground mt-1">הוסיפו את הדירות שאתם בודקים ותתחילו לנהל את החיפוש</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={() => navigate("/properties/new")} className="gap-2" size="lg">
                <Plus className="w-5 h-5" />הוסף נכס ראשון
              </Button>
              <Button onClick={() => navigate("/settings")} variant="outline" className="gap-2" size="lg">
                <Settings className="w-5 h-5" />הגדר העדפות חיפוש
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">שלום, {profile?.display_name || "משתמש"} 👋</h1>
          <p className="text-muted-foreground text-sm mt-0.5">סטטוס החיפוש שלך</p>
        </div>
        <Button onClick={() => navigate("/properties/new")} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" />הוסף נכס
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[
          { label: "סה״כ", value: total, icon: Building2, color: "text-primary" },
          { label: "פעילים", value: activeCount, icon: TrendingUp, color: "text-primary" },
          { label: "חזקים", value: topScore, icon: Star, color: "text-success" },
          { label: "מעל תקציב", value: overBudget, icon: DollarSign, color: "text-warning" },
          { label: "דגלים", value: criticalFlags, icon: AlertTriangle, color: "text-destructive" },
          { label: "חסר מידע", value: lowData, icon: ClipboardList, color: "text-muted-foreground" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-3 text-center">
              <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
              <p className="text-xl font-bold">{value}</p>
              <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top Candidates */}
      {topCandidates.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground flex items-center gap-1.5">
            <Star className="w-4 h-4 text-primary" />מועמדים מובילים
          </h2>
          {topCandidates.map(p => (
            <Card key={p.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/properties/${p.id}`)}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.city}{p.neighborhood ? ` · ${p.neighborhood}` : ""}</p>
                    {p.next_action && (
                      <p className="text-xs text-muted-foreground mt-1">📋 {p.next_action}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {budgetBadge(p.within_budget_status)}
                    {(p.red_flag_count ?? 0) > 0 && (
                      <Badge variant="outline" className="text-destructive border-destructive/30 text-xs gap-0.5">
                        <AlertTriangle className="w-3 h-3" />{p.red_flag_count}
                      </Badge>
                    )}
                    <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-sm px-2">
                      {Math.round(p.final_match_score!)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Attention Needed */}
      {needsAttention.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-warning" />דורש תשומת לב
          </h2>
          {needsAttention.map(p => (
            <div
              key={p.id}
              className="flex items-center justify-between p-3 rounded-lg border border-border bg-card cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => navigate(`/properties/${p.id}`)}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.city}</p>
              </div>
              <Badge variant="outline" className="text-warning border-warning/30 text-xs shrink-0">
                {getAttentionReason(p)}
              </Badge>
            </div>
          ))}
        </div>
      )}

      {/* Next Actions */}
      {upcoming.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />פעולות קרובות
          </h2>
          {upcoming.map(p => (
            <Card key={p.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/properties/${p.id}`)}>
              <CardContent className="p-3 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.next_action}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {new Date(p.next_action_due_date!).toLocaleDateString("he-IL")}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Search Health */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-muted-foreground flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />בריאות החיפוש
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-2 rounded-lg bg-muted">
              <p className="text-lg font-bold">{avgScore > 0 ? Math.round(avgScore) : "—"}</p>
              <p className="text-[10px] text-muted-foreground">ציון ממוצע</p>
            </div>
            <div className="p-2 rounded-lg bg-muted">
              <p className="text-lg font-bold">{avgCost > 0 ? `₪${Math.round(avgCost).toLocaleString()}` : "—"}</p>
              <p className="text-[10px] text-muted-foreground">עלות ממוצעת</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>ביקורים ({withVisits}/{activeCount})</span>
              <span>{activeCount > 0 ? Math.round(withVisits / activeCount * 100) : 0}%</span>
            </div>
            <Progress value={activeCount > 0 ? (withVisits / activeCount) * 100 : 0} className="h-1.5" />
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {allStatuses.map(status => {
              const count = all.filter(p => p.status === status).length;
              if (count === 0) return null;
              return (
                <Badge key={status} variant="outline" className="text-xs font-normal">
                  {status}: {count}
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      {recent.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground">פעילות אחרונה</h2>
          {recent.map(p => (
            <div
              key={p.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              onClick={() => navigate(`/properties/${p.id}`)}
            >
              <span className="text-sm truncate flex-1">{p.title}</span>
              <Badge variant="outline" className="text-xs shrink-0">{p.status}</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;

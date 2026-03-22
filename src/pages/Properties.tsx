import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Building2, MapPin, Search, AlertTriangle, Star, Bookmark, Trophy } from "lucide-react";
import { statusGradients, budgetBadgeClass, budgetLabel } from "@/lib/constants";
import ScoreRing from "@/components/property/ScoreRing";

const statusOptions = [
  { value: "all", label: "כל הסטטוסים" },
  { value: "חדש", label: "חדש" },
  { value: "ליצירת קשר", label: "ליצירת קשר" },
  { value: "ביקור נקבע", label: "ביקור נקבע" },
  { value: "בוקר", label: "בוקר" },
  { value: "בבדיקה", label: "בבדיקה" },
  { value: "במשא ומתן", label: "במשא ומתן" },
  { value: "מועמד מוביל", label: "מועמד מוביל" },
  { value: "נחתם", label: "נחתם" },
  { value: "נדחה", label: "נדחה" },
];

const sortOptions = [
  { value: "newest", label: "חדש ביותר" },
  { value: "rent_asc", label: "שכירות ↑" },
  { value: "rent_desc", label: "שכירות ↓" },
  { value: "score", label: "ציון ↓" },
];

const priorityFilters = [
  { value: "all", label: "הכל" },
  { value: "favorites", label: "⭐ מועדפות" },
  { value: "shortlisted", label: "📋 ברשימה" },
  { value: "top", label: "🏆 מובילות" },
];

const Properties = () => {
  const { workspaceId } = useWorkspaceContext();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const { data: properties, isLoading } = useQuery({
    queryKey: ["properties", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  let filtered = (properties ?? [])
    .filter((p) => statusFilter === "all" || p.status === statusFilter)
    .filter((p) => {
      if (priorityFilter === "favorites") return (p as any).is_favorite;
      if (priorityFilter === "shortlisted") return (p as any).is_shortlisted;
      if (priorityFilter === "top") return (p as any).is_top_candidate;
      return true;
    })
    .filter((p) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return (p.title?.toLowerCase().includes(s) || p.address?.toLowerCase().includes(s) || p.city?.toLowerCase().includes(s));
    });

  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "rent_asc": return (a.monthly_rent ?? Infinity) - (b.monthly_rent ?? Infinity);
      case "rent_desc": return (b.monthly_rent ?? 0) - (a.monthly_rent ?? 0);
      case "score": return (b.final_match_score ?? 0) - (a.final_match_score ?? 0);
      default: return 0;
    }
  });

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">נכסים</h1>
        <Button size="sm" onClick={() => navigate("/properties/new")} className="gap-1">
          <Plus className="w-4 h-4" />
          הוסף
        </Button>
      </div>

      {/* Filters */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="חיפוש לפי כתובת, עיר..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-9" />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {priorityFilters.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <Building2 className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">אין נכסים{statusFilter !== "all" ? " בסטטוס זה" : " עדיין"}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filtered.map((property) => {
          const grad = statusGradients[property.status] ?? statusGradients["חדש"];
          const isFav = (property as any).is_favorite;
          const isShort = (property as any).is_shortlisted;
          const isTop = (property as any).is_top_candidate;
          const budgetLbl = budgetLabel(property.within_budget_status);
          return (
            <Card
              key={property.id}
              role="button"
              tabIndex={0}
              aria-label={`פתח פרטי נכס: ${property.title}`}
              onKeyDown={(e) => e.key === "Enter" && navigate(`/properties/${property.id}`)}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => navigate(`/properties/${property.id}`)}
            >
              {/* Gradient header */}
              <div
                className="relative h-16 px-4 flex items-center justify-between"
                style={{ background: `linear-gradient(135deg, ${grad.from}, ${grad.to})` }}
              >
                {/* Status badge */}
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ color: grad.text, backgroundColor: `${grad.accent}25`, border: `1px solid ${grad.accent}50` }}
                >
                  {property.status}
                </span>

                {/* Priority icons */}
                <div className="flex items-center gap-1">
                  {isFav  && <Star    className="w-4 h-4 drop-shadow-sm" style={{ color: "#f59e0b" }} fill="#f59e0b" />}
                  {isTop  && <Trophy  className="w-4 h-4 drop-shadow-sm" style={{ color: "#d97706" }} fill="#d97706" />}
                  {isShort && <Bookmark className="w-4 h-4 drop-shadow-sm" style={{ color: "#3b82f6" }} fill="#3b82f6" />}
                </div>

                {/* Score ring — centered, overlapping bottom edge */}
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-7 z-10">
                  <ScoreRing score={property.final_match_score} size={52} />
                </div>
              </div>

              {/* Content */}
              <CardContent className="pt-10 pb-4 px-4 text-center">
                <h3 className="font-bold text-sm text-foreground truncate">{property.title}</h3>

                {(property.address || property.city) && (
                  <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1 truncate">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{property.city || property.address}</span>
                  </p>
                )}

                {/* Key stats */}
                <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                  {property.monthly_rent && (
                    <span className="text-sm font-semibold text-foreground">
                      ₪{Number(property.monthly_rent).toLocaleString()}
                    </span>
                  )}
                  {property.rooms && <span className="text-xs text-muted-foreground">{property.rooms} חד׳</span>}
                  {property.size_sqm && <span className="text-xs text-muted-foreground">{property.size_sqm} מ״ר</span>}
                </div>

                {/* Badges */}
                <div className="flex flex-wrap items-center justify-center gap-1 mt-2">
                  {budgetLbl && (
                    <Badge variant="outline" className={`${budgetBadgeClass(property.within_budget_status)} text-xs`}>
                      {budgetLbl}
                    </Badge>
                  )}
                  {(property.red_flag_count ?? 0) > 0 && (
                    <Badge variant="outline" className="text-destructive border-destructive/30 gap-0.5 text-xs">
                      <AlertTriangle className="w-3 h-3" />{property.red_flag_count}
                    </Badge>
                  )}
                  {property.data_completion_percent != null && (
                    <Badge variant="outline" className={`text-xs ${
                      (property.data_completion_percent ?? 0) >= 75 ? "text-success border-success/30" :
                      (property.data_completion_percent ?? 0) >= 50 ? "text-primary border-primary/30" :
                      "text-warning border-warning/30"
                    }`}>
                      {Math.round(property.data_completion_percent)}% מידע
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Properties;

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
import { statusColors } from "@/lib/constants";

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
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="חיפוש לפי שם, כתובת, עיר..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 h-10"
            aria-label="חיפוש נכסים"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full h-10 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full h-10 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {priorityFilters.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full h-10 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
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
        <Card className="border-2 border-dashed border-primary/20 bg-primary/5">
          <CardContent className="p-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
              <Building2 className="w-7 h-7 text-primary/60" />
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">
                {search || statusFilter !== "all" || priorityFilter !== "all"
                  ? "לא נמצאו נכסים התואמים את הסינון"
                  : "עדיין לא הוספתם נכסים"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {search || statusFilter !== "all" || priorityFilter !== "all"
                  ? "נסו לשנות את הסינון או לנקות את החיפוש"
                  : "הוסיפו את הדירות שאתם בודקים ותתחילו לנהל את החיפוש"}
              </p>
            </div>
            {!search && statusFilter === "all" && priorityFilter === "all" && (
              <Button onClick={() => navigate("/properties/new")} className="gap-2 mx-auto">
                <Plus className="w-4 h-4" />הוסף נכס ראשון
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {filtered.map((property) => {
          const statusClass = statusColors[property.status] ?? statusColors["חדש"];
          const isFav = (property as any).is_favorite;
          const isShort = (property as any).is_shortlisted;
          const isTop = (property as any).is_top_candidate;
          return (
            <Card
              key={property.id}
              role="button"
              tabIndex={0}
              aria-label={`פתח פרטי נכס: ${property.title}`}
              onKeyDown={(e) => e.key === "Enter" && navigate(`/properties/${property.id}`)}
              className="cursor-pointer hover:shadow-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => navigate(`/properties/${property.id}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {isFav && <Star className="w-3.5 h-3.5 text-yellow-500 shrink-0" fill="currentColor" />}
                      {isTop && <Trophy className="w-3.5 h-3.5 text-amber-600 shrink-0" fill="currentColor" />}
                      {isShort && <Bookmark className="w-3.5 h-3.5 text-blue-500 shrink-0" fill="currentColor" />}
                      <h3 className="font-semibold text-foreground truncate">{property.title}</h3>
                    </div>
                    {(property.address || property.city) && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{property.address}{property.city ? `, ${property.city}` : ""}</span>
                      </p>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      {property.monthly_rent && (
                        <span className="text-sm font-medium text-foreground">₪{Number(property.monthly_rent).toLocaleString()}</span>
                      )}
                      {property.rooms && <span className="text-xs text-muted-foreground">{property.rooms} חד׳</span>}
                      {property.size_sqm && <span className="text-xs text-muted-foreground">{property.size_sqm} מ"ר</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant="outline" className={statusClass}>{property.status}</Badge>
                    {property.final_match_score != null && (
                      <Badge variant="outline" className="font-bold">{Math.round(property.final_match_score)}</Badge>
                    )}
                    {property.data_completion_percent != null && (
                      <Badge variant="outline" className={`text-xs ${(property.data_completion_percent ?? 0) >= 75 ? "text-success border-success/30" : (property.data_completion_percent ?? 0) >= 50 ? "text-primary border-primary/30" : "text-warning border-warning/30"}`}>
                        {Math.round(property.data_completion_percent)}%
                      </Badge>
                    )}
                    {(property.red_flag_count ?? 0) > 0 && (
                      <Badge variant="outline" className="text-destructive border-destructive/30 gap-0.5">
                        <AlertTriangle className="w-3 h-3" />{property.red_flag_count}
                      </Badge>
                    )}
                  </div>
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

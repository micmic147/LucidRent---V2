import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Plus, Building2, MapPin, Search, AlertTriangle, Star, Bookmark, Trophy, StickyNote, Filter, Download, ImageIcon } from "lucide-react";
import { statusGradients, budgetBadgeClass, budgetLabel } from "@/lib/constants";
import ScoreRing from "@/components/property/ScoreRing";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { workspaceKeys } from "@/lib/queryKeys";
import { WORKSPACE_DATA_CACHE, CONFIG_CACHE } from "@/lib/queryConfig";
import { invalidateProperty } from "@/lib/cacheInvalidation";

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
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [cityFilter, setCityFilter] = useState("all");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [roomsFilter, setRoomsFilter] = useState("all");
  const [coverUrls, setCoverUrls] = useState<Record<string, string>>({});

  const { data: properties, isLoading } = useQuery({
    queryKey: workspaceKeys.properties(workspaceId),
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
    ...WORKSPACE_DATA_CACHE,
  });

  // Fetch cover images
  const { data: coverMedia } = useQuery({
    queryKey: workspaceKeys.coverMedia(workspaceId),
    queryFn: async () => {
      const { data } = await supabase
        .from("property_media")
        .select("property_id, file_path")
        .eq("workspace_id", workspaceId!)
        .eq("is_cover", true);
      return data ?? [];
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  // Generate signed URLs for cover images
  useEffect(() => {
    if (!coverMedia?.length) return;
    const paths = coverMedia.map(m => m.file_path);
    supabase.storage.from("property-media").createSignedUrls(paths, 3600).then(({ data }) => {
      if (!data) return;
      const map: Record<string, string> = {};
      data.forEach((item, i) => {
        if (item.signedUrl) {
          const propertyId = coverMedia[i].property_id;
          map[propertyId] = item.signedUrl;
        }
      });
      setCoverUrls(map);
    });
  }, [coverMedia]);

  // Extract unique cities for filter
  const cities = [...new Set((properties ?? []).map(p => p.city).filter(Boolean))] as string[];

  let filtered = (properties ?? [])
    .filter((p) => statusFilter === "all" || p.status === statusFilter)
    .filter((p) => {
      if (priorityFilter === "favorites") return p.is_favorite;
      if (priorityFilter === "shortlisted") return p.is_shortlisted;
      if (priorityFilter === "top") return p.is_top_candidate;
      return true;
    })
    .filter((p) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return (p.title?.toLowerCase().includes(s) || p.address?.toLowerCase().includes(s) || p.city?.toLowerCase().includes(s));
    })
    .filter((p) => cityFilter === "all" || p.city === cityFilter)
    .filter((p) => {
      const min = minRent ? Number(minRent) : null;
      const max = maxRent ? Number(maxRent) : null;
      if (min && (p.monthly_rent == null || Number(p.monthly_rent) < min)) return false;
      if (max && (p.monthly_rent == null || Number(p.monthly_rent) > max)) return false;
      return true;
    })
    .filter((p) => {
      if (roomsFilter === "all") return true;
      if (roomsFilter === "6+") return (p.rooms ?? 0) >= 6;
      return p.rooms != null && Number(p.rooms) === Number(roomsFilter);
    });

  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "rent_asc": return (a.monthly_rent ?? Infinity) - (b.monthly_rent ?? Infinity);
      case "rent_desc": return (b.monthly_rent ?? 0) - (a.monthly_rent ?? 0);
      case "score": return (b.final_match_score ?? 0) - (a.final_match_score ?? 0);
      default: return 0;
    }
  });

  const toggleFavorite = async (e: React.MouseEvent, propertyId: string, current: boolean) => {
    e.stopPropagation();
    const { error } = await supabase.from("properties").update({ is_favorite: !current }).eq("id", propertyId);
    if (error) { toast.error("שגיאה בעדכון"); return; }
    queryClient.invalidateQueries({ queryKey: ["properties", workspaceId] });
  };

  const saveNote = async (propertyId: string, note: string) => {
    const { error } = await supabase.from("properties").update({ summary_notes: note }).eq("id", propertyId);
    if (error) { toast.error("שגיאה בשמירת הערה"); return; }
    queryClient.invalidateQueries({ queryKey: ["properties", workspaceId] });
    toast.success("הערה נשמרה");
  };

  const exportToExcel = () => {
    const rows = filtered.map(p => ({
      "שם": p.title,
      "כתובת": p.address || "",
      "עיר": p.city || "",
      "סטטוס": p.status,
      "שכירות חודשית": p.monthly_rent ? Number(p.monthly_rent) : "",
      "חדרים": p.rooms ? Number(p.rooms) : "",
      'שטח (מ"ר)': p.size_sqm ? Number(p.size_sqm) : "",
      "ציון התאמה": p.final_match_score ? Math.round(Number(p.final_match_score)) : "",
      "תקציב": budgetLabel(p.within_budget_status) || "",
      "הערות": p.summary_notes || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "נכסים");
    XLSX.writeFile(wb, "lucidrent-properties.xlsx");
    toast.success("הקובץ יורד...");
  };

  const hasAdvancedFilters = cityFilter !== "all" || minRent || maxRent || roomsFilter !== "all";

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">נכסים</h1>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={exportToExcel} className="gap-1.5" disabled={filtered.length === 0}>
            <Download className="w-4 h-4" />
            ייצוא
          </Button>
          <Button size="sm" onClick={() => navigate("/properties/new")} className="gap-1">
            <Plus className="w-4 h-4" />
            הוסף
          </Button>
        </div>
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

        {/* Advanced Filters */}
        <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs w-full justify-start text-muted-foreground">
              <Filter className="w-3.5 h-3.5" />
              סינון מתקדם
              {hasAdvancedFilters && <Badge variant="default" className="text-[10px] px-1.5 py-0 h-4">{[cityFilter !== "all", minRent, maxRent, roomsFilter !== "all"].filter(Boolean).length}</Badge>}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger><SelectValue placeholder="עיר" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל הערים</SelectItem>
                  {cities.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={roomsFilter} onValueChange={setRoomsFilter}>
                <SelectTrigger><SelectValue placeholder="חדרים" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל החדרים</SelectItem>
                  {[1, 2, 3, 4, 5].map(n => <SelectItem key={n} value={String(n)}>{n} חד׳</SelectItem>)}
                  <SelectItem value="6+">6+ חד׳</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input type="number" placeholder="שכירות מינימום" value={minRent} onChange={e => setMinRent(e.target.value)} />
              <Input type="number" placeholder="שכירות מקסימום" value={maxRent} onChange={e => setMaxRent(e.target.value)} />
            </div>
            {hasAdvancedFilters && (
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => { setCityFilter("all"); setMinRent(""); setMaxRent(""); setRoomsFilter("all"); }}>
                נקה סינון מתקדם
              </Button>
            )}
          </CollapsibleContent>
        </Collapsible>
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
          const coverUrl = coverUrls[property.id];
          const budgetLbl = budgetLabel(property.within_budget_status);
          return (
            <PropertyCard
              key={property.id}
              property={property}
              grad={grad}
              coverUrl={coverUrl}
              budgetLbl={budgetLbl}
              onNavigate={() => navigate(`/properties/${property.id}`)}
              onToggleFavorite={toggleFavorite}
              onSaveNote={saveNote}
            />
          );
        })}
      </div>
    </div>
  );
};

// Extracted card component
function PropertyCard({ property, grad, coverUrl, budgetLbl, onNavigate, onToggleFavorite, onSaveNote }: {
  property: any;
  grad: { from: string; to: string; text: string; accent: string };
  coverUrl?: string;
  budgetLbl: string;
  onNavigate: () => void;
  onToggleFavorite: (e: React.MouseEvent, id: string, current: boolean) => void;
  onSaveNote: (id: string, note: string) => void;
}) {
  const [noteText, setNoteText] = useState(property.summary_notes || "");
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={`פתח פרטי נכס: ${property.title}`}
      onKeyDown={(e) => e.key === "Enter" && onNavigate()}
      className="cursor-pointer hover:shadow-lg transition-all duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={onNavigate}
    >
      {/* Gradient header with optional cover image */}
      <div
        className="relative h-20 px-4 flex items-center justify-between"
        style={{
          background: coverUrl
            ? `linear-gradient(135deg, ${grad.from}cc, ${grad.to}cc)`
            : `linear-gradient(135deg, ${grad.from}, ${grad.to})`,
        }}
      >
        {coverUrl && (
          <img
            src={coverUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-60"
            loading="lazy"
          />
        )}

        {/* Status badge */}
        <span
          className="relative z-10 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ color: grad.text, backgroundColor: `${grad.accent}25`, border: `1px solid ${grad.accent}50` }}
        >
          {property.status}
        </span>

        {/* Action icons */}
        <div className="relative z-10 flex items-center gap-1">
          {/* Favorite star toggle */}
          <button
            onClick={(e) => onToggleFavorite(e, property.id, property.is_favorite)}
            className="p-1 rounded-full hover:bg-black/10 transition-colors"
            aria-label={property.is_favorite ? "הסר ממועדפים" : "הוסף למועדפים"}
          >
            <Star
              className="w-4 h-4 drop-shadow-sm"
              style={{ color: property.is_favorite ? "#f59e0b" : grad.text }}
              fill={property.is_favorite ? "#f59e0b" : "none"}
            />
          </button>

          {/* Quick note */}
          <Popover open={noteOpen} onOpenChange={(open) => { if (!open) { setTimeout(() => setNoteOpen(false), 0); } else { setNoteOpen(true); } }}>
            <PopoverTrigger asChild>
              <button
                onClick={(e) => { e.stopPropagation(); setNoteOpen(true); }}
                className="p-1 rounded-full hover:bg-black/10 transition-colors"
                aria-label="הערה מהירה"
              >
                <StickyNote
                  className="w-4 h-4 drop-shadow-sm"
                  style={{ color: property.summary_notes ? "#8b5cf6" : grad.text }}
                  fill={property.summary_notes ? "#8b5cf640" : "none"}
                />
              </button>
            </PopoverTrigger>
            <PopoverContent
              className="w-64 p-3 space-y-2"
              onClick={(e) => e.stopPropagation()}
              onPointerDownOutside={(e) => e.preventDefault()}
              onInteractOutside={(e) => e.preventDefault()}
              side="bottom"
              align="end"
            >
              <p className="text-xs font-medium text-muted-foreground">הערה מהירה</p>
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder='לדוגמא: "להתקשר מחר"'
                className="min-h-[60px] text-sm"
                rows={3}
              />
              <Button
                size="sm"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  onSaveNote(property.id, noteText);
                  setNoteOpen(false);
                }}
              >
                שמור
              </Button>
            </PopoverContent>
          </Popover>

          {property.is_top_candidate && <Trophy className="w-4 h-4 drop-shadow-sm" style={{ color: "#d97706" }} fill="#d97706" />}
          {property.is_shortlisted && <Bookmark className="w-4 h-4 drop-shadow-sm" style={{ color: "#3b82f6" }} fill="#3b82f6" />}
        </div>

        {/* Score ring */}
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

        {/* Quick note preview */}
        {property.summary_notes && (
          <p className="text-[10px] text-muted-foreground italic mt-1 truncate">
            📝 {property.summary_notes}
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
}

export default Properties;

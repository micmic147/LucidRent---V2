import { useState, useMemo } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import PropertyMap from "@/components/map/PropertyMap";
import MapFilters, { type MapFilterState } from "@/components/map/MapFilters";
import PropertyInfoCard from "@/components/map/PropertyInfoCard";
import { GOOGLE_MAPS_API_KEY } from "@/lib/constants";

const GOOGLE_MAPS_KEY = GOOGLE_MAPS_API_KEY;

const SearchMap = () => {
  const { workspaceId } = useWorkspaceContext();

  const [filters, setFilters] = useState<MapFilterState>({
    status: "all",
    onlyBudget: false,
    onlyMamad: false,
    onlyLeading: false,
    noRedFlags: false,
  });

  const { data: allProperties = [], isLoading } = useQuery({
    queryKey: ["properties-map", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("id, title, address, city, neighborhood, monthly_rent, true_monthly_cost, rooms, status, final_match_score, within_budget_status, latitude, longitude, geocoding_status, has_mamad, red_flag_count, map_visibility")
        .eq("workspace_id", workspaceId!)
        .neq("status", "נדחה")
        .neq("status", "rejected");
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const mappable = allProperties.filter(p => p.latitude != null && p.longitude != null && p.map_visibility !== false);
  const unmappable = allProperties.filter(p => (p.latitude == null || p.longitude == null) && p.geocoding_status !== "pending");

  const filtered = useMemo(() => {
    let result = mappable;
    if (filters.status !== "all") result = result.filter(p => p.status === filters.status);
    if (filters.onlyBudget) result = result.filter(p => p.within_budget_status === "במסגרת התקציב");
    if (filters.onlyMamad) result = result.filter(p => p.has_mamad === true);
    if (filters.onlyLeading) result = result.filter(p => p.status === "מועמד מוביל");
    if (filters.noRedFlags) result = result.filter(p => !p.red_flag_count || p.red_flag_count === 0);
    return result;
  }, [mappable, filters]);

  if (!GOOGLE_MAPS_KEY) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground" dir="rtl">
        <AlertTriangle className="w-10 h-10 mb-3 text-warning" />
        <p className="text-lg font-medium">מפתח Google Maps לא הוגדר</p>
        <p className="text-sm">יש להוסיף את VITE_GOOGLE_MAPS_API_KEY להגדרות הפרויקט</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="animate-slide-up -mx-4 -mt-5">
        <div className="px-4 pt-4 pb-2 space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="w-full" style={{ height: "calc(100dvh - 200px)" }} />
      </div>
    );
  }

  return (
    <div className="animate-slide-up -mx-4 -mt-5" dir="rtl">
      <div className="px-4 pt-4 pb-2 space-y-2">
        <h1 className="text-xl font-bold">מפת חיפוש</h1>

        {unmappable.length > 0 && (
          <div className="flex items-center gap-2 bg-warning/10 text-warning border border-warning/20 rounded-lg px-3 py-2 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{unmappable.length} נכסים לא מוצגים על המפה — יש לעדכן את הכתובת</span>
          </div>
        )}

        <MapFilters filters={filters} onChange={setFilters} />
      </div>

      {/* Desktop: map + sidebar | Mobile: map stacked above list */}
      <div className="flex flex-col md:flex-row" style={{ height: "calc(100dvh - 200px)", minHeight: "400px" }}>
        {/* Map — takes remaining height on mobile, full height on desktop */}
        <div className="flex-1 min-h-[45vh] md:min-h-0">
          <PropertyMap
            properties={filtered.map(p => ({
              ...p,
              latitude: p.latitude!,
              longitude: p.longitude!,
            }))}
            apiKey={GOOGLE_MAPS_KEY}
          />
        </div>

        {/* Sidebar */}
        <div className="md:w-[300px] md:border-r border-t md:border-t-0 border-border overflow-y-auto bg-background scrollbar-hide">
          <div className="p-3 space-y-2">
            <p className="text-xs font-medium text-muted-foreground px-1">
              {filtered.length > 0 ? `${filtered.length} נכסים על המפה` : ""}
            </p>
            {filtered.map(p => (
              <div key={p.id} className="border border-border rounded-xl p-2 hover:border-primary/30 hover:bg-muted/30 transition-colors">
                <PropertyInfoCard property={p} />
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
                  <MapPin className="w-6 h-6 text-muted-foreground/50" />
                </div>
                <p className="text-sm font-medium text-foreground">אין נכסים להצגה</p>
                <p className="text-xs text-muted-foreground mt-1">נסו לשנות את הפילטרים</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchMap;

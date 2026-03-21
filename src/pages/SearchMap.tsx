import { useState, useMemo } from "react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import PropertyMap from "@/components/map/PropertyMap";
import MapFilters, { type MapFilterState } from "@/components/map/MapFilters";
import PropertyInfoCard from "@/components/map/PropertyInfoCard";

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

const SearchMap = () => {
  const { workspaceId } = useWorkspace();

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
        .neq("status", "נדחה");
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
    return <div className="flex items-center justify-center py-20 text-muted-foreground">טוען נכסים...</div>;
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

      {/* Desktop: map + sidebar | Mobile: map + list below */}
      <div className="flex flex-col md:flex-row" style={{ height: "calc(100vh - 220px)" }}>
        <div className="flex-1 min-h-[300px]">
          <PropertyMap
            properties={filtered.map(p => ({
              ...p,
              latitude: p.latitude!,
              longitude: p.longitude!,
            }))}
            apiKey={GOOGLE_MAPS_KEY}
          />
        </div>

        <div className="md:w-[320px] md:border-r border-border overflow-y-auto bg-background p-3 space-y-2 max-h-[300px] md:max-h-full">
          <p className="text-xs text-muted-foreground">{filtered.length} נכסים על המפה</p>
          {filtered.map(p => (
            <div key={p.id} className="border border-border rounded-lg p-2">
              <PropertyInfoCard
                property={{
                  ...p,
                  latitude: p.latitude!,
                  longitude: p.longitude!,
                }}
              />
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">אין נכסים להצגה עם הפילטרים הנוכחיים</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchMap;

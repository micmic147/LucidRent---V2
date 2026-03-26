import { useState, useMemo, useEffect } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import PropertyMap from "@/components/map/PropertyMap";
import MapFilters, { type MapFilterState } from "@/components/map/MapFilters";
import PropertyInfoCard from "@/components/map/PropertyInfoCard";
import { workspaceKeys, referenceKeys } from "@/lib/queryKeys";
import { WORKSPACE_DATA_CACHE, REFERENCE_CACHE } from "@/lib/queryConfig";

const SearchMap = () => {
  const { workspaceId } = useWorkspaceContext();

  const [filters, setFilters] = useState<MapFilterState>({
    status: "all",
    onlyBudget: false,
    onlyMamad: false,
    onlyLeading: false,
    noRedFlags: false,
  });

  // Fetch Google Maps API key from edge function
  const { data: mapsKey, isLoading: keyLoading } = useQuery({
    queryKey: referenceKeys.mapsKey(),
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("get-maps-key");
      if (error) throw error;
      return (data as { key: string }).key || "";
    },
    ...REFERENCE_CACHE,
    retry: 1,
  });

  const { data: allProperties = [], isLoading } = useQuery({
    queryKey: workspaceKeys.propertiesMap(workspaceId),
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
    ...WORKSPACE_DATA_CACHE,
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

  if (keyLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin ml-2" />
        <span>טוען מפה...</span>
      </div>
    );
  }

  if (!mapsKey) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground" dir="rtl">
        <AlertTriangle className="w-10 h-10 mb-3 text-warning" />
        <p className="text-lg font-medium">מפתח Google Maps לא הוגדר</p>
        <p className="text-sm">יש להוסיף את GOOGLE_MAPS_API_KEY להגדרות הפרויקט</p>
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
      <div className="flex flex-col md:flex-row" style={{ height: "calc(100dvh - 200px)" }}>
        <div className="flex-1 min-h-[45vh]">
          <PropertyMap
            properties={filtered.map(p => ({
              ...p,
              latitude: p.latitude!,
              longitude: p.longitude!,
            }))}
            apiKey={mapsKey}
          />
        </div>

        <div className="md:w-[320px] md:border-r border-border overflow-y-auto bg-background p-3 space-y-2 max-h-[300px] md:max-h-full">
          <p className="text-xs text-muted-foreground">{filtered.length} נכסים על המפה</p>
          {filtered.map(p => (
            <div key={p.id} className="border border-border rounded-lg p-2">
              <PropertyInfoCard property={p} />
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

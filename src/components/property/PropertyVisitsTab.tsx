import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarPlus, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const PropertyVisitsTab = ({ propertyId, workspaceId }: Props) => {
  const navigate = useNavigate();

  const { data: visits, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "visits", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("visits")
        .select("*")
        .eq("property_id", propertyId)
        .order("visit_date", { ascending: false });
      return data ?? [];
    },
  });

  const impressionLabels: Record<number, string> = {
    1: "😞 גרוע",
    2: "😐 בינוני",
    3: "🙂 סביר",
    4: "😊 טוב",
    5: "🤩 מעולה",
  };

  return (
    <div className="space-y-4">
      <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${propertyId}/visit/new`)} className="gap-1 w-full">
        <CalendarPlus className="w-4 h-4" />
        הוסף ביקור חדש
      </Button>

      {isLoading && <p className="text-center text-muted-foreground py-4">טוען...</p>}

      {!isLoading && visits?.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <Calendar className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">עדיין לא נרשמו ביקורים</p>
          </CardContent>
        </Card>
      )}

      {visits?.map((visit) => (
        <Card key={visit.id}>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{new Date(visit.visit_date).toLocaleDateString("he-IL")}</span>
              {visit.overall_impression && (
                <span className="text-sm">{impressionLabels[visit.overall_impression] ?? visit.overall_impression}</span>
              )}
            </div>
            {visit.visit_notes && <p className="text-sm text-muted-foreground">{visit.visit_notes}</p>}

            <div className="flex flex-wrap gap-1.5 text-xs">
              {visit.moisture_found && <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">רטיבות!</span>}
              {visit.checked_water_pressure && <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground">לחץ מים ✓</span>}
              {visit.checked_windows && <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground">חלונות ✓</span>}
              {visit.checked_cell_reception && <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground">קליטה ✓</span>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default PropertyVisitsTab;

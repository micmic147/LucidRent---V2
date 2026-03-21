import { useNavigate } from "react-router-dom";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Building2, MapPin } from "lucide-react";

const statusMap: Record<string, { label: string; className: string }> = {
  new: { label: "חדש", className: "bg-primary/10 text-primary border-primary/20" },
  visited: { label: "בוקר", className: "bg-accent/10 text-accent border-accent/20" },
  applied: { label: "הוגשה בקשה", className: "bg-warning/10 text-warning border-warning/20" },
  rejected: { label: "נדחה", className: "bg-destructive/10 text-destructive border-destructive/20" },
  accepted: { label: "התקבל!", className: "bg-success/10 text-success border-success/20" },
};

const Properties = () => {
  const { workspaceId } = useWorkspace();
  const navigate = useNavigate();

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

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">הנכסים שלי</h1>
        <Button size="sm" onClick={() => navigate("/properties/new")} className="gap-1">
          <Plus className="w-4 h-4" />
          הוסף
        </Button>
      </div>

      {isLoading && <p className="text-muted-foreground text-center py-8">טוען...</p>}

      {!isLoading && properties?.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <Building2 className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">אין נכסים עדיין</p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {properties?.map((property) => {
          const status = statusMap[property.status] ?? statusMap.new;
          return (
            <Card key={property.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 flex-1">
                    <h3 className="font-semibold text-foreground">{property.title}</h3>
                    {property.address && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {property.address}
                      </p>
                    )}
                    {property.asking_rent && (
                      <p className="text-sm font-medium text-foreground">
                        ₪{Number(property.asking_rent).toLocaleString()} / חודש
                      </p>
                    )}
                  </div>
                  <Badge variant="outline" className={status.className}>
                    {status.label}
                  </Badge>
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

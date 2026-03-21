import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const severityLabels: Record<string, { label: string; className: string }> = {
  low: { label: "נמוכה", className: "bg-muted text-muted-foreground" },
  medium: { label: "בינונית", className: "bg-warning/10 text-warning border-warning/30" },
  high: { label: "גבוהה", className: "bg-destructive/10 text-destructive border-destructive/30" },
  critical: { label: "קריטית", className: "bg-destructive text-destructive-foreground" },
};

const PropertyRedFlagsTab = ({ propertyId, workspaceId }: Props) => {
  const { data: flags, isLoading } = useQuery({
    queryKey: ["property-red-flags", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_red_flags")
        .select("*")
        .eq("property_id", propertyId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">דגלים אדומים</h3>
        {(flags?.length ?? 0) > 0 && (
          <Badge variant="outline" className="text-destructive border-destructive/30">{flags!.length}</Badge>
        )}
      </div>

      {isLoading && <p className="text-center text-muted-foreground py-4">טוען...</p>}

      {!isLoading && flags?.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">לא נמצאו דגלים אדומים 👍</p>
          </CardContent>
        </Card>
      )}

      {flags?.map((flag) => {
        const sev = severityLabels[flag.severity] ?? severityLabels.medium;
        return (
          <Card key={flag.id} className={flag.is_resolved ? "opacity-60" : ""}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{flag.title_he}</p>
                  {flag.description_he && <p className="text-xs text-muted-foreground">{flag.description_he}</p>}
                  {flag.is_resolved && flag.resolved_note && (
                    <p className="text-xs text-success">✓ {flag.resolved_note}</p>
                  )}
                </div>
                <Badge variant="outline" className={sev.className}>{sev.label}</Badge>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default PropertyRedFlagsTab;

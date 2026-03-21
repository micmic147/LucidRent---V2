import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { getStrengths, getWeaknesses, getHardConstraintFailures } from "@/lib/scoring";

interface Props {
  property: any;
  workspaceId: string;
}

const boolLabel = (val: boolean | null) => val === true ? "כן" : val === false ? "לא" : "—";

const PropertyOverviewTab = ({ property, workspaceId }: Props) => {
  const { data: prefs } = useQuery({
    queryKey: ["workspace-preferences", workspaceId],
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId).single();
      return data;
    },
    enabled: !!workspaceId,
  });

  const strengths = getStrengths(property);
  const weaknesses = getWeaknesses(property);
  const failures = prefs ? getHardConstraintFailures(property, prefs) : [];

  return (
    <div className="space-y-4">
      {/* Score Explanation Card */}
      {(strengths.length > 0 || weaknesses.length > 0 || failures.length > 0) && (
        <Card>
          <CardContent className="p-4 space-y-3">
            {failures.length > 0 && (
              <div>
                <p className="text-xs font-medium text-destructive flex items-center gap-1 mb-1.5">
                  <AlertTriangle className="w-3 h-3" />חריגות חובה
                </p>
                <div className="flex flex-wrap gap-1">
                  {failures.map((f, i) => (
                    <Badge key={i} variant="outline" className="text-destructive border-destructive/30 text-xs">{f}</Badge>
                  ))}
                </div>
              </div>
            )}
            {strengths.length > 0 && (
              <div>
                <p className="text-xs font-medium text-success flex items-center gap-1 mb-1.5">
                  <CheckCircle2 className="w-3 h-3" />יתרונות
                </p>
                <div className="flex flex-wrap gap-1">
                  {strengths.map((s, i) => (
                    <Badge key={i} variant="outline" className="text-success border-success/30 text-xs">{s}</Badge>
                  ))}
                </div>
              </div>
            )}
            {weaknesses.length > 0 && (
              <div>
                <p className="text-xs font-medium text-warning mb-1.5">חסרונות</p>
                <div className="flex flex-wrap gap-1">
                  {weaknesses.map((w, i) => (
                    <Badge key={i} variant="outline" className="text-warning border-warning/30 text-xs">{w}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Key details */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground">פרטים בסיסיים</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted-foreground">חדרים:</span> <span className="font-medium">{property.rooms ?? "—"}</span></div>
            <div><span className="text-muted-foreground">חדרי שינה:</span> <span className="font-medium">{property.bedrooms ?? "—"}</span></div>
            <div><span className="text-muted-foreground">שטח:</span> <span className="font-medium">{property.size_sqm ? `${property.size_sqm} מ"ר` : "—"}</span></div>
            <div><span className="text-muted-foreground">קומה:</span> <span className="font-medium">{property.floor != null ? `${property.floor}/${property.total_floors_in_building ?? "?"}` : "—"}</span></div>
            <div><span className="text-muted-foreground">ממ"ד:</span> <span className="font-medium">{boolLabel(property.has_mamad)}</span></div>
            <div><span className="text-muted-foreground">מעלית:</span> <span className="font-medium">{boolLabel(property.has_elevator)}</span></div>
            <div><span className="text-muted-foreground">חניה:</span> <span className="font-medium">{boolLabel(property.has_parking)}</span></div>
            <div><span className="text-muted-foreground">מרפסת:</span> <span className="font-medium">{property.balcony_sqm ? `${property.balcony_sqm} מ"ר` : "—"}</span></div>
          </div>
        </CardContent>
      </Card>

      {/* Scores summary */}
      {property.final_match_score != null && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground">ציונים</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                <span>ציון כללי</span>
                <Badge variant="outline" className="font-bold">{Math.round(property.final_match_score)}</Badge>
              </div>
              {property.winter_score != null && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                  <span>חורף</span>
                  <Badge variant="outline">{Math.round(property.winter_score)}</Badge>
                </div>
              )}
              {property.family_score != null && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                  <span>משפחה</span>
                  <Badge variant="outline">{Math.round(property.family_score)}</Badge>
                </div>
              )}
              {property.risk_score != null && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-muted">
                  <span>סיכון</span>
                  <Badge variant="outline" className="text-destructive">{Math.round(property.risk_score)}</Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Budget status */}
      {property.within_budget_status && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">מצב תקציבי</span>
              <Badge variant="outline" className={
                property.within_budget_status === "במסגרת התקציב" ? "text-success border-success/30" :
                property.within_budget_status === "גבולי" ? "text-warning border-warning/30" :
                "text-destructive border-destructive/30"
              }>
                {property.within_budget_status}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {property.summary_notes && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">הערות</h3>
            <p className="text-sm">{property.summary_notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PropertyOverviewTab;

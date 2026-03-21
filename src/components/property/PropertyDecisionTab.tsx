import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, XCircle, TrendingUp } from "lucide-react";
import { getStrengths, getWeaknesses, getHardConstraintFailures } from "@/lib/scoring";

interface Props {
  property: any;
  workspaceId: string;
}

const PropertyDecisionTab = ({ property, workspaceId }: Props) => {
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

  const budgetClass =
    property.within_budget_status === "במסגרת התקציב" ? "text-success border-success/30" :
    property.within_budget_status === "גבולי" ? "text-warning border-warning/30" :
    property.within_budget_status === "מעל התקציב" ? "text-destructive border-destructive/30" : "";

  return (
    <div className="space-y-4">
      {/* Score */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm text-muted-foreground">ציון התאמה סופי</h3>
            {property.final_match_score != null ? (
              <span className="text-3xl font-bold text-primary">{Math.round(property.final_match_score)}</span>
            ) : (
              <span className="text-sm text-muted-foreground">לא חושב</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              { label: "חורף", val: property.winter_score },
              { label: "משפחה", val: property.family_score },
              { label: "סיכון", val: property.risk_score, danger: true },
            ].map(({ label, val, danger }) => val != null && (
              <div key={label} className="flex justify-between p-2 rounded-lg bg-muted">
                <span>{label}</span>
                <span className={`font-medium ${danger && Number(val) > 40 ? "text-destructive" : ""}`}>{Math.round(val)}</span>
              </div>
            ))}
            {property.within_budget_status && (
              <div className="col-span-2 flex justify-between p-2 rounded-lg bg-muted">
                <span>תקציב</span>
                <Badge variant="outline" className={budgetClass}>{property.within_budget_status}</Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Hard Constraint Failures */}
      {failures.length > 0 && (
        <Card className="border-destructive/30">
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm text-destructive flex items-center gap-1 mb-2">
              <AlertTriangle className="w-4 h-4" />חריגות מדרישות חובה
            </h3>
            <ul className="space-y-1">
              {failures.map((f, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Strengths */}
      {strengths.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm text-success flex items-center gap-1 mb-2">
              <CheckCircle2 className="w-4 h-4" />יתרונות מרכזיים
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {strengths.map((s, i) => (
                <Badge key={i} variant="outline" className="text-success border-success/30">{s}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weaknesses */}
      {weaknesses.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm text-warning flex items-center gap-1 mb-2">
              <TrendingUp className="w-4 h-4 rotate-180" />חסרונות
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {weaknesses.map((w, i) => (
                <Badge key={i} variant="outline" className="text-warning border-warning/30">{w}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Decision & Status */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">סטטוס</span>
            <span className="font-medium">{property.status}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">החלטה</span>
            <span className="font-medium">{property.decision ?? "—"}</span>
          </div>
          {property.next_action && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">פעולה הבאה</span>
              <span className="font-medium">{property.next_action}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PropertyDecisionTab;

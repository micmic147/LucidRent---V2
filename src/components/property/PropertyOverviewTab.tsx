import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { getStrengths, getWeaknesses, getHardConstraintFailures } from "@/lib/scoring";
import { budgetBadgeClass } from "@/lib/constants";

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

  const hasScoreData = property.final_match_score != null || strengths.length > 0 || weaknesses.length > 0;

  // Generate score explanation prose
  const getScoreExplanation = () => {
    if (property.final_match_score == null) return null;
    const parts: string[] = [];
    const score = Math.round(property.final_match_score);
    if (score >= 75) parts.push("הדירה מתאימה מאוד להעדפות שהגדרתם");
    else if (score >= 50) parts.push("הדירה מתאימה חלקית להעדפות שלכם");
    else parts.push("הדירה לא מתאימה היטב להעדפות שהגדרתם");

    if (failures.length > 0) parts.push(`יש ${failures.length} חריגות מדרישות חובה`);
    if (property.risk_score != null && property.risk_score > 40) parts.push("רמת הסיכון גבוהה");
    if (property.winter_score != null && property.winter_score >= 70) parts.push("הדירה מוכנה לחורף");
    if (property.family_score != null && property.family_score >= 70) parts.push("הדירה מתאימה למשפחה");

    return parts.join(". ") + ".";
  };

  return (
    <div className="space-y-4">
      {/* Smart Summary Card */}
      <Card className="border-primary/10">
        <CardContent className="p-4 space-y-4">
          {/* Score + budget row */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">ציון התאמה סופי</p>
              {property.final_match_score != null ? (
                <span className="text-3xl font-bold text-primary">{Math.round(property.final_match_score)}</span>
              ) : (
                <span className="text-sm text-muted-foreground">לא חושב עדיין</span>
              )}
            </div>
            <div className="flex flex-col gap-1.5 items-end">
              {property.within_budget_status && (
                <Badge variant="outline" className={
                  property.within_budget_status === "במסגרת התקציב" ? "text-success border-success/30" :
                  property.within_budget_status === "גבולי" ? "text-warning border-warning/30" :
                  "text-destructive border-destructive/30"
                }>
                  {property.within_budget_status}
                </Badge>
              )}
              {property.true_monthly_cost && (
                <span className="text-xs text-muted-foreground">₪{Number(property.true_monthly_cost).toLocaleString()} / חודש</span>
              )}
            </div>
          </div>

          {/* Score explanation */}
          {getScoreExplanation() && (
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                <Info className="w-3 h-3" />
                למה הציון יצא כך
              </p>
              <p className="text-sm text-foreground">{getScoreExplanation()}</p>
            </div>
          )}

          {/* Subscores */}
          {(property.winter_score != null || property.family_score != null || property.risk_score != null) && (
            <div className="grid grid-cols-3 gap-2">
              {property.winter_score != null && (
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">חורף</p>
                  <p className="text-lg font-semibold">{Math.round(property.winter_score)}</p>
                </div>
              )}
              {property.family_score != null && (
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">משפחה</p>
                  <p className="text-lg font-semibold">{Math.round(property.family_score)}</p>
                </div>
              )}
              {property.risk_score != null && (
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">סיכון</p>
                  <p className={`text-lg font-semibold ${property.risk_score > 40 ? "text-destructive" : ""}`}>
                    {Math.round(property.risk_score)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Failures */}
          {failures.length > 0 && (
            <div>
              <p className="text-xs font-medium text-destructive flex items-center gap-1 mb-1.5">
                <AlertTriangle className="w-3 h-3" />חריגות מדרישות חובה
              </p>
              <div className="flex flex-wrap gap-1">
                {failures.map((f, i) => (
                  <Badge key={i} variant="outline" className="text-destructive border-destructive/30 text-xs">{f}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Strengths */}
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

          {/* Weaknesses */}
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

      {/* Next action + status */}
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
          {property.next_action_due_date && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">תאריך יעד</span>
              <span className="font-medium">{property.next_action_due_date}</span>
            </div>
          )}
        </CardContent>
      </Card>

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

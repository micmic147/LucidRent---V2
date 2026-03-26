import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, XCircle, TrendingUp, HelpCircle } from "lucide-react";
import { getStrengths, getWeaknesses, getHardConstraintFailures, computeDetailedCompleteness } from "@/lib/scoring";
import PropertyCompletenessCard from "@/components/property/PropertyCompletenessCard";

interface Props {
  property: any;
  workspaceId: string;
}

const PropertyDecisionTab = ({ property, workspaceId }: Props) => {
  const { data: prefs } = useQuery({
    queryKey: ["workspace", workspaceId, "preferences"],
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId).single();
      return data;
    },
    enabled: !!workspaceId,
  });

  const { data: visitCount } = useQuery({
    queryKey: ["workspace", workspaceId, "visit-count", property.id],
    queryFn: async () => {
      const { count } = await supabase.from("visits").select("id", { count: "exact", head: true }).eq("property_id", property.id);
      return count ?? 0;
    },
    enabled: !!property.id,
  });

  const { data: questionStats } = useQuery({
    queryKey: ["workspace", workspaceId, "question-stats", property.id],
    queryFn: async () => {
      const { data } = await supabase.from("property_questions").select("answered").eq("property_id", property.id);
      const total = data?.length ?? 0;
      const answered = data?.filter(q => q.answered).length ?? 0;
      return { total, answered };
    },
    enabled: !!property.id,
  });

  const completeness = computeDetailedCompleteness(property, visitCount ?? 0, questionStats?.answered ?? 0, questionStats?.total ?? 0);

  const strengths = getStrengths(property);
  const weaknesses = getWeaknesses(property);
  const failures = prefs ? getHardConstraintFailures(property, prefs) : [];

  const budgetClass =
    property.within_budget_status === "במסגרת התקציב" ? "text-success border-success/30" :
    property.within_budget_status === "גבולי" ? "text-warning border-warning/30" :
    property.within_budget_status === "מעל התקציב" ? "text-destructive border-destructive/30" : "";

  // Generate prose explanation
  const getProseExplanation = () => {
    const parts: string[] = [];
    if (property.final_match_score != null) {
      const score = Math.round(property.final_match_score);
      if (score >= 75) parts.push("הדירה קיבלה ציון גבוה — היא מתאימה היטב להעדפות שלכם.");
      else if (score >= 50) parts.push("הדירה קיבלה ציון בינוני — יש נקודות חוזק אך גם חסרונות.");
      else parts.push("הדירה קיבלה ציון נמוך — כדאי לבחון חלופות.");
    }
    if (strengths.length > 0) parts.push(`מה עובד טוב: ${strengths.slice(0, 3).join(", ")}.`);
    if (weaknesses.length > 0) parts.push(`מה פוגע בציון: ${weaknesses.slice(0, 3).join(", ")}.`);
    if (failures.length > 0) parts.push(`תנאי חובה שלא מתקיימים: ${failures.join(", ")}.`);
    if (property.risk_score != null && property.risk_score > 40) parts.push("יש סיכון מיוחד שדורש תשומת לב.");
    return parts.length > 0 ? parts.join(" ") : null;
  };

  return (
    <div className="space-y-4">
      {/* Completeness Card */}
      <PropertyCompletenessCard completeness={completeness} />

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

      {/* Prose explanation */}
      {getProseExplanation() && (
        <Card className="bg-muted/30">
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm text-muted-foreground flex items-center gap-1 mb-2">
              <HelpCircle className="w-4 h-4" />למה הציון יצא כך
            </h3>
            <p className="text-sm text-foreground leading-relaxed">{getProseExplanation()}</p>
          </CardContent>
        </Card>
      )}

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
        <CardContent className="p-4 space-y-3">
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

          {/* Helper prompts */}
          <div className="border-t border-border pt-3 mt-3 space-y-2">
            <p className="text-xs text-muted-foreground italic">💡 מה עדיין חסר כדי לקבל החלטה?</p>
            <p className="text-xs text-muted-foreground italic">💡 מה הסיבה המרכזית להתקדם או לוותר?</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PropertyDecisionTab;

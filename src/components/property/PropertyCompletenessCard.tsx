import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle } from "lucide-react";
import type { DetailedCompleteness } from "@/lib/scoring";

interface Props {
  completeness: DetailedCompleteness;
  compact?: boolean;
}

const confidenceColor = (state: string) => {
  if (state === "מוכן להחלטה") return "text-success border-success/30 bg-success/10";
  if (state === "כמעט מוכן להחלטה") return "text-primary border-primary/30 bg-primary/10";
  if (state === "תמונה טובה") return "text-primary border-primary/30";
  if (state === "מידע בסיסי בלבד") return "text-warning border-warning/30";
  return "text-destructive border-destructive/30";
};

const progressColor = (percent: number) => {
  if (percent >= 80) return "bg-success";
  if (percent >= 50) return "bg-primary";
  if (percent >= 30) return "bg-warning";
  return "bg-destructive";
};

const PropertyCompletenessCard = ({ completeness, compact = false }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const { percent, confidenceState, decisionReadiness, missingItems, categoryBreakdown } = completeness;

  if (compact) {
    return (
      <Badge variant="outline" className={`text-xs ${percent >= 75 ? "text-success border-success/30" : percent >= 50 ? "text-primary border-primary/30" : "text-warning border-warning/30"}`}>
        {percent}%
      </Badge>
    );
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-muted-foreground">בשלות לקבלת החלטה</h3>
          <Badge variant="outline" className={confidenceColor(confidenceState)}>
            {confidenceState}
          </Badge>
        </div>

        {/* Main progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>השלמת מידע</span>
            <span className="font-medium">{percent}%</span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={`h-full rounded-full transition-all ${progressColor(percent)}`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Decision readiness */}
        <div className="flex items-center gap-2 text-sm">
          {percent >= 85 ? (
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-warning shrink-0" />
          )}
          <span>{decisionReadiness}</span>
        </div>

        {/* Category breakdown */}
        <div className="space-y-1.5">
          {categoryBreakdown.map(cat => (
            <div key={cat.category} className="space-y-0.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{cat.category}</span>
                <span>{cat.percent}%</span>
              </div>
              <div className="relative h-1 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full rounded-full transition-all ${progressColor(cat.percent)}`}
                  style={{ width: `${cat.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Missing items (collapsible) */}
        {missingItems.length > 0 && (
          <div>
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {missingItems.length} פרטים חסרים
            </button>
            {expanded && (
              <ul className="mt-1.5 space-y-0.5 text-xs text-muted-foreground">
                {missingItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-warning mt-0.5">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PropertyCompletenessCard;

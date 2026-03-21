import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";

interface Props {
  property: any;
}

const fmt = (val: number | null) => val != null ? `₪${Number(val).toLocaleString()}` : "—";

const budgetBadgeClass = (status: string | null) => {
  if (!status) return "";
  if (status === "במסגרת התקציב") return "text-success border-success/30";
  if (status === "גבולי") return "text-warning border-warning/30";
  return "text-destructive border-destructive/30";
};

const PropertyFinancialsTab = ({ property }: Props) => {
  return (
    <div className="space-y-4">
      {/* True monthly cost highlight */}
      {property.true_monthly_cost && (
        <Card className="border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                  <Info className="w-3 h-3" />
                  עלות חודשית אמיתית
                </p>
                <p className="text-2xl font-bold text-primary">{fmt(property.true_monthly_cost)}</p>
                <p className="text-xs text-muted-foreground mt-1">זו העלות החודשית האמיתית שלך כולל כל ההוצאות</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                {property.within_budget_status && (
                  <Badge variant="outline" className={budgetBadgeClass(property.within_budget_status)}>
                    {property.within_budget_status}
                  </Badge>
                )}
                {property.cost_per_sqm && (
                  <span className="text-xs text-muted-foreground">{fmt(property.cost_per_sqm)} / מ"ר</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground">עלויות חודשיות</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>שכירות</span><span className="font-medium">{fmt(property.monthly_rent)}</span></div>
            <div className="flex justify-between"><span>ועד בית</span><span className="font-medium">{fmt(property.vaad_bayit)}</span></div>
            <div className="flex justify-between"><span>ארנונה (דו-חודשי)</span><span className="font-medium">{fmt(property.arnona_bimonthly)}</span></div>
            <div className="flex justify-between"><span>חשמל (הערכה)</span><span className="font-medium">{fmt(property.electricity_estimate)}</span></div>
            <div className="flex justify-between"><span>מים/גז (הערכה)</span><span className="font-medium">{fmt(property.water_gas_estimate)}</span></div>
            <div className="flex justify-between"><span>חניה</span><span className="font-medium">{fmt(property.parking_cost)}</span></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground">חוזה</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>משך חוזה</span><span className="font-medium">{property.contract_duration_months ? `${property.contract_duration_months} חודשים` : "—"}</span></div>
            <div className="flex justify-between"><span>אופציית הארכה</span><span className="font-medium">{property.has_extension_option === true ? "כן" : property.has_extension_option === false ? "לא" : "—"}</span></div>
            <div className="flex justify-between"><span>יציאה מוקדמת</span><span className="font-medium">{property.early_exit_possible === true ? "אפשרי" : property.early_exit_possible === false ? "לא" : "—"}</span></div>
            <div className="flex justify-between"><span>סוג ערבות</span><span className="font-medium">{property.guarantee_type || "—"}</span></div>
            <div className="flex justify-between"><span>סכום ערבות</span><span className="font-medium">{fmt(property.guarantee_amount)}</span></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PropertyFinancialsTab;

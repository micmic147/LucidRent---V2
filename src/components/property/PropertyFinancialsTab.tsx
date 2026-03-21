import { Card, CardContent } from "@/components/ui/card";

interface Props {
  property: any;
}

const fmt = (val: number | null) => val != null ? `₪${Number(val).toLocaleString()}` : "—";

const PropertyFinancialsTab = ({ property }: Props) => {
  return (
    <div className="space-y-4">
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
            <div className="border-t border-border pt-2 flex justify-between font-bold">
              <span>עלות חודשית אמיתית</span>
              <span>{fmt(property.true_monthly_cost)}</span>
            </div>
            {property.cost_per_sqm && (
              <div className="flex justify-between text-muted-foreground">
                <span>עלות למ"ר</span>
                <span>{fmt(property.cost_per_sqm)}</span>
              </div>
            )}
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

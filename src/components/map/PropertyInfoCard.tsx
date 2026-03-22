import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { statusColors, budgetBadgeClass, budgetLabel } from "@/lib/constants";

interface Props {
  property: {
    id: string;
    title: string;
    address?: string | null;
    city?: string | null;
    neighborhood?: string | null;
    monthly_rent?: number | null;
    true_monthly_cost?: number | null;
    rooms?: number | null;
    status: string;
    final_match_score?: number | null;
    within_budget_status?: string | null;
  };
}

const PropertyInfoCard = ({ property }: Props) => {
  const navigate = useNavigate();

  return (
    <div className="min-w-[220px] max-w-[280px] space-y-2 p-1 text-right" dir="rtl">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge className={statusColors[property.status] || ""}>{property.status}</Badge>
        {property.within_budget_status && (
          <Badge variant="outline" className={budgetBadgeClass(property.within_budget_status)}>
            {budgetLabel(property.within_budget_status)}
          </Badge>
        )}
      </div>

      {property.address && <p className="text-sm font-medium text-foreground">{property.address}</p>}
      <p className="text-xs text-muted-foreground">
        {[property.city, property.neighborhood].filter(Boolean).join(" · ")}
      </p>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        {property.rooms && <span>חדרים: {property.rooms}</span>}
        {property.monthly_rent && <span>שכ״ד: ₪{property.monthly_rent.toLocaleString()}</span>}
        {property.true_monthly_cost && <span>עלות אמיתית: ₪{property.true_monthly_cost.toLocaleString()}</span>}
        {property.final_match_score != null && <span>ציון: {property.final_match_score}</span>}
      </div>

      <Button size="sm" className="w-full mt-2" onClick={() => navigate(`/properties/${property.id}`)}>
        פתח נכס
      </Button>
    </div>
  );
};

export default PropertyInfoCard;

import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

interface Props {
  property: any;
}

const boolLabel = (val: boolean | null) => val === true ? "כן" : val === false ? "לא" : "—";

const ratingLabel = (val: number | null) => val != null ? `${val}/5` : "—";

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between py-1.5 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium text-foreground">{value}</span>
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card>
    <CardContent className="p-4">
      <h3 className="font-semibold text-sm text-muted-foreground mb-2">{title}</h3>
      <div className="divide-y divide-border">{children}</div>
    </CardContent>
  </Card>
);

const PropertyBasicDetailsTab = ({ property }: Props) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${property.id}/edit`)} className="gap-1">
          <Edit className="w-4 h-4" />
          ערוך פרטים
        </Button>
      </div>

      <Section title="מיקום">
        <DetailRow label="כתובת" value={property.address || "—"} />
        <DetailRow label="עיר" value={property.city || "—"} />
        <DetailRow label="שכונה" value={property.neighborhood || "—"} />
        <DetailRow label="קומה" value={property.floor != null ? `${property.floor}/${property.total_floors_in_building ?? "?"}` : "—"} />
        <DetailRow label="מדרגות לכניסה" value={property.steps_to_entrance != null ? String(property.steps_to_entrance) : "—"} />
      </Section>

      <Section title="מפרט">
        <DetailRow label="חדרים" value={property.rooms != null ? String(property.rooms) : "—"} />
        <DetailRow label="חדרי שינה" value={property.bedrooms != null ? String(property.bedrooms) : "—"} />
        <DetailRow label="חדרי רחצה" value={property.bathrooms != null ? String(property.bathrooms) : "—"} />
        <DetailRow label='שטח (מ"ר)' value={property.size_sqm != null ? String(property.size_sqm) : "—"} />
        <DetailRow label="ריהוט" value={property.furnished_level || "—"} />
        <DetailRow label="תאריך כניסה" value={property.entry_date || "—"} />
      </Section>

      <Section title="מאפיינים">
        <DetailRow label='ממ"ד' value={boolLabel(property.has_mamad)} />
        <DetailRow label="חניה" value={boolLabel(property.has_parking)} />
        {property.has_parking && property.parking_type && <DetailRow label="סוג חניה" value={property.parking_type} />}
        <DetailRow label="מחסן" value={boolLabel(property.has_storage)} />
        <DetailRow label="סורגים" value={boolLabel(property.has_bars)} />
        <DetailRow label="אמבטיה" value={boolLabel(property.has_bathtub)} />
        <DetailRow label="חימום" value={boolLabel(property.has_heating)} />
        {property.has_heating && property.heating_type && <DetailRow label="סוג חימום" value={property.heating_type} />}
        <DetailRow label="חלונות כפולים" value={boolLabel(property.double_glazed_windows)} />
        <DetailRow label="מרפסת" value={boolLabel(property.has_balcony)} />
        {property.has_balcony && (
          <>
            <DetailRow label='מרפסת (מ"ר)' value={property.balcony_area_unknown ? "לא ידוע" : (property.balcony_sqm != null ? String(property.balcony_sqm) : "—")} />
            <DetailRow label="מרפסת בטוחה" value={boolLabel(property.safe_balcony)} />
          </>
        )}
        <DetailRow label="מעלית" value={boolLabel(property.has_elevator)} />
        {property.has_elevator && (
          <>
            {property.elevator_count != null && <DetailRow label="מספר מעליות" value={String(property.elevator_count)} />}
            {property.shabbat_elevator_count != null && <DetailRow label="מעליות שבת" value={String(property.shabbat_elevator_count)} />}
          </>
        )}
        <DetailRow label="מזגן" value={boolLabel(property.has_ac)} />
        {property.has_ac && (
          <>
            {property.ac_count != null && <DetailRow label="כמות מזגנים" value={String(property.ac_count)} />}
            {property.ac_types?.length > 0 && <DetailRow label="סוג/מיקום" value={property.ac_types.map((t: string) => {
              const map: Record<string, string> = { mini_central: "מיני מרכזי", living_room: "סלון", master_bedroom: "חדר הורים", all_bedrooms: "כל חדרי שינה", extra_room: "חדר נוסף", other: "אחר" };
              return map[t] || t;
            }).join(", ")} />}
            {property.ac_other_text && <DetailRow label="פרט מזגן" value={property.ac_other_text} />}
          </>
        )}
      </Section>

      <Section title="סביבה">
        <DetailRow label="תחבורה ציבורית" value={ratingLabel(property.public_transport_rating)} />
        <DetailRow label="נוחות יומיומית" value={ratingLabel(property.daily_convenience_rating)} />
        <DetailRow label="פארק קרוב" value={boolLabel(property.park_nearby)} />
        <DetailRow label="בתי ספר קרובים" value={boolLabel(property.schools_nearby)} />
        <DetailRow label="כביש ראשי קרוב" value={boolLabel(property.near_main_road)} />
        <DetailRow label="רעש מהרחוב" value={property.noise_from_street != null ? `${property.noise_from_street}/5` : "—"} />
      </Section>

      <Section title="מצב ואיכות">
        <DetailRow label="מצב כללי" value={ratingLabel(property.overall_condition_rating)} />
        <DetailRow label="מצב בניין" value={ratingLabel(property.building_condition_rating)} />
        <DetailRow label="אור טבעי" value={ratingLabel(property.natural_light_rating)} />
        <DetailRow label="שקט" value={ratingLabel(property.quiet_rating)} />
        <DetailRow label="פרטיות" value={ratingLabel(property.privacy_rating)} />
        <DetailRow label="אוורור" value={ratingLabel(property.ventilation_rating)} />
        <DetailRow label="בידוד" value={property.insulation_quality || "—"} />
        <DetailRow label="סוג דוד" value={property.boiler_type || "—"} />
      </Section>
    </div>
  );
};

export default PropertyBasicDetailsTab;

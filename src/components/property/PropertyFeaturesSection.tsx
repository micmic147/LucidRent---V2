import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import YesNoSelector from "@/components/ui/yes-no-selector";

interface Props {
  form: any;
  set: (key: string, val: any) => void;
  numVal: (key: string) => any;
  boolVal: (key: string) => boolean;
}

const AC_TYPE_OPTIONS = [
  { value: "mini_central", label: "מיני מרכזי" },
  { value: "living_room", label: "מזגן בסלון" },
  { value: "master_bedroom", label: "מזגן בחדר הורים" },
  { value: "all_bedrooms", label: "מזגן בכל חדר שינה" },
  { value: "extra_room", label: "מזגן בחדר נוסף / משרד" },
  { value: "other", label: "אחר" },
];

const FeatureRow = ({ label, fieldKey, form, set }: { label: string; fieldKey: string; form: any; set: (k: string, v: any) => void }) => (
  <div className="flex items-center justify-between py-2">
    <Label className="text-sm">{label}</Label>
    <YesNoSelector value={form[fieldKey]} onChange={v => set(fieldKey, v)} className="w-[130px]" />
  </div>
);

const SubFieldContainer = ({ children, show }: { children: React.ReactNode; show: boolean }) => {
  if (!show) return null;
  return (
    <div className="mr-3 pr-3 border-r-2 border-primary/20 space-y-3 pb-2 animate-in fade-in slide-in-from-top-1 duration-200">
      {children}
    </div>
  );
};

const PropertyFeaturesSection = ({ form, set, numVal, boolVal }: Props) => {
  const acTypes: string[] = form.ac_types ?? [];
  const toggleAcType = (type: string) => {
    const next = acTypes.includes(type) ? acTypes.filter(t => t !== type) : [...acTypes, type];
    set("ac_types", next.length ? next : null);
    if (type === "other" && acTypes.includes("other")) {
      set("ac_other_text", null);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">מאפייני הדירה</CardTitle></CardHeader>
      <CardContent className="space-y-1 divide-y divide-border">
        {/* Simple binary features */}
        <FeatureRow label='ממ"ד' fieldKey="has_mamad" form={form} set={set} />
        <FeatureRow label="חניה" fieldKey="has_parking" form={form} set={set} />
        {form.has_parking === true && (
          <SubFieldContainer show>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">סוג חניה</Label>
              <Input value={form.parking_type ?? ""} onChange={e => set("parking_type", e.target.value || null)} placeholder="למשל: מקורה, תת-קרקעית..." />
            </div>
          </SubFieldContainer>
        )}
        <FeatureRow label="מחסן" fieldKey="has_storage" form={form} set={set} />
        <FeatureRow label="סורגים" fieldKey="has_bars" form={form} set={set} />
        <FeatureRow label="אמבטיה" fieldKey="has_bathtub" form={form} set={set} />
        <FeatureRow label="חימום" fieldKey="has_heating" form={form} set={set} />
        {form.has_heating === true && (
          <SubFieldContainer show>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">סוג חימום</Label>
              <Input value={form.heating_type ?? ""} onChange={e => set("heating_type", e.target.value || null)} placeholder="למשל: רדיאטורים, רצפתי..." />
            </div>
          </SubFieldContainer>
        )}
        <FeatureRow label="חלונות כפולים" fieldKey="double_glazed_windows" form={form} set={set} />

        {/* ── Balcony section ── */}
        <div className="pt-1">
          <FeatureRow label="מרפסת" fieldKey="has_balcony" form={form} set={set} />
          <SubFieldContainer show={form.has_balcony === true}>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex-1 space-y-1">
                  <Label className="text-xs text-muted-foreground">כמה מ"ר המרפסת?</Label>
                  <Input
                    type="number"
                    value={form.balcony_area_unknown ? "" : (numVal("balcony_sqm"))}
                    onChange={e => set("balcony_sqm", e.target.value ? Number(e.target.value) : null)}
                    disabled={form.balcony_area_unknown === true}
                    dir="ltr"
                    placeholder="שטח"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer pt-5">
                  <Checkbox
                    checked={form.balcony_area_unknown === true}
                    onCheckedChange={(v) => {
                      set("balcony_area_unknown", !!v);
                      if (v) set("balcony_sqm", null);
                    }}
                  />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">לא יודע</span>
                </label>
              </div>
              <FeatureRow label="מרפסת בטוחה" fieldKey="safe_balcony" form={form} set={set} />
            </div>
          </SubFieldContainer>
        </div>

        {/* ── Elevator section ── */}
        <div className="pt-1">
          <FeatureRow label="מעלית" fieldKey="has_elevator" form={form} set={set} />
          <SubFieldContainer show={form.has_elevator === true}>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">כמה מעליות יש?</Label>
                <Input
                  type="number"
                  min={1}
                  value={numVal("elevator_count")}
                  onChange={e => {
                    const v = e.target.value ? Number(e.target.value) : null;
                    set("elevator_count", v);
                    // Clamp shabbat to total
                    if (v != null && form.shabbat_elevator_count != null && form.shabbat_elevator_count > v) {
                      set("shabbat_elevator_count", v);
                    }
                  }}
                  dir="ltr"
                />
              </div>
              {(form.elevator_count ?? 0) >= 1 && (
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">כמה מעליות שבת יש?</Label>
                  <Input
                    type="number"
                    min={0}
                    max={form.elevator_count ?? undefined}
                    value={numVal("shabbat_elevator_count")}
                    onChange={e => {
                      const v = e.target.value ? Number(e.target.value) : null;
                      const max = form.elevator_count ?? Infinity;
                      set("shabbat_elevator_count", v != null ? Math.min(v, max) : null);
                    }}
                    dir="ltr"
                  />
                </div>
              )}
            </div>
          </SubFieldContainer>
        </div>

        {/* ── AC section ── */}
        <div className="pt-1">
          <FeatureRow label="מזגן" fieldKey="has_ac" form={form} set={set} />
          <SubFieldContainer show={form.has_ac === true}>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">כמה מזגנים?</Label>
                <Input
                  type="number"
                  min={0}
                  value={numVal("ac_count")}
                  onChange={e => set("ac_count", e.target.value ? Number(e.target.value) : null)}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">סוג/מיקום מזגנים</Label>
                <div className="flex flex-wrap gap-2">
                  {AC_TYPE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleAcType(opt.value)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        acTypes.includes(opt.value)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:bg-muted/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {acTypes.includes("other") && (
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">פרט</Label>
                  <Input
                    value={form.ac_other_text ?? ""}
                    onChange={e => set("ac_other_text", e.target.value || null)}
                    placeholder="תיאור נוסף..."
                  />
                </div>
              )}
            </div>
          </SubFieldContainer>
        </div>

        {/* Steps to entrance */}
        <div className="pt-2 space-y-1">
          <Label className="text-xs text-muted-foreground">מדרגות לכניסה</Label>
          <Input type="number" value={numVal("steps_to_entrance")} onChange={e => set("steps_to_entrance", e.target.value ? Number(e.target.value) : null)} dir="ltr" />
        </div>
      </CardContent>
    </Card>
  );
};

export default PropertyFeaturesSection;

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { logPropertyEvent } from "@/lib/activityLog";
import { workspaceKeys } from "@/lib/queryKeys";
import { WORKSPACE_DATA_CACHE, CONFIG_CACHE, SUBRESOURCE_CACHE } from "@/lib/queryConfig";
import { invalidatePropertyFull } from "@/lib/cacheInvalidation";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { computeAllScores } from "@/lib/scoring";
import YesNoSelector from "@/components/ui/yes-no-selector";
import PropertyFeaturesSection from "@/components/property/PropertyFeaturesSection";
import CustomFieldsSection from "@/components/property/CustomFieldsSection";
import CityAutocomplete from "@/components/address/CityAutocomplete";
import StreetAutocomplete from "@/components/address/StreetAutocomplete";

const sourceOptions = [
  { value: "yad2", label: "יד2" },
  { value: "facebook", label: "פייסבוק" },
  { value: "madlan", label: "מדלן" },
  { value: "broker", label: "מתווך" },
  { value: "friend", label: "חבר/מכר" },
  { value: "sign", label: "שלט בבניין" },
  { value: "other", label: "אחר" },
];
const PropertyEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspaceContext();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>(null);

  const { data: property } = useQuery({
    queryKey: workspaceKeys.property(workspaceId, id!),
    queryFn: async () => {
      const { data } = await supabase.from("properties").select("*").eq("id", id!).single();
      return data;
    },
    enabled: !!id,
    ...WORKSPACE_DATA_CACHE,
  });

  const { data: prefs } = useQuery({
    queryKey: workspaceKeys.preferences(workspaceId),
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId!).single();
      return data;
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const { data: redFlags } = useQuery({
    queryKey: workspaceKeys.redFlags(workspaceId, id!),
    queryFn: async () => {
      const { data } = await supabase.from("property_red_flags").select("*").eq("property_id", id!);
      return data ?? [];
    },
    enabled: !!id,
    ...SUBRESOURCE_CACHE,
  });

  const { data: primaryContact } = useQuery({
    queryKey: ["primary-contact", property?.primary_contact_id],
    queryFn: async () => {
      const { data } = await supabase.from("contacts").select("full_name, phone").eq("id", property!.primary_contact_id!).single();
      return data;
    },
    enabled: !!property?.primary_contact_id,
  });

  useEffect(() => {
    if (property) setForm({ ...property });
  }, [property]);

  const set = (key: string, val: any) => setForm((f: any) => ({ ...f, [key]: val }));

  const handleCityChange = (cityName: string, code: number | null) => {
    setForm((f: any) => ({
      ...f,
      city: cityName,
      city_code: code,
      street: "",
      street_code: null,
    }));
  };

  const handleStreetChange = (streetName: string, code: number | null) => {
    setForm((f: any) => ({
      ...f,
      street: streetName,
      street_code: code,
      address: [streetName, f?.house_number].filter(Boolean).join(" ") || null,
    }));
  };

  const handleHouseNumberChange = (val: string) => {
    setForm((f: any) => ({
      ...f,
      house_number: val || null,
      address: [f?.street, val].filter(Boolean).join(" ") || null,
    }));
  };
  const numVal = (key: string) => form[key] ?? "";
  const boolVal = (key: string) => form[key] === true;

  const handleSave = async () => {
    if (!form || !prefs) return;
    setSaving(true);

    const scores = computeAllScores(form, prefs, redFlags?.filter(f => !f.is_resolved).length ?? 0, redFlags);
    const updated = { ...form, ...scores };

    const { id: _id, created_at, workspace_id, updated_at, created_by, created_by_user_id, date_added, ...updateData } = updated;

    const { error } = await supabase.from("properties").update(updateData).eq("id", id!);
    if (error) {
      toast.error("שגיאה בשמירה");
    } else {
      toast.success("הנכס עודכן בהצלחה!");

      // Log activity events
      if (workspaceId && id) {
        logPropertyEvent(workspaceId, id, "property_updated", "הנכס עודכן", null, user?.id);
        if (property?.status !== form.status) {
          logPropertyEvent(workspaceId, id, "property_status_changed", `עודכן סטטוס ל־"${form.status}"`, null, user?.id);
        }
        if (property?.decision !== form.decision && form.decision) {
          logPropertyEvent(workspaceId, id, "property_decision_changed", `עודכנה החלטה ל־"${form.decision}"`, null, user?.id);
        }
      }

      // Save custom field values
      if ((window as any).__saveCustomFields) {
        await (window as any).__saveCustomFields();
      }
      queryClient.invalidateQueries({ queryKey: ["property", id] });
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["field-values", id] });

      // Re-geocode if address changed
      const addressChanged = property?.address !== form.address || property?.city !== form.city;
      if (addressChanged && (form.address || form.city)) {
        supabase.functions.invoke("geocode-address", {
          body: { propertyId: id, address: form.address, city: form.city },
        }).catch(() => {});
      }

      navigate(`/properties/${id}`);
    }
    setSaving(false);
  };

  if (!property && !form) return <p className="text-center text-muted-foreground py-8">טוען נכס...</p>;
  if (!form) return <p className="text-center text-muted-foreground py-8">לא נמצא נכס</p>;

  const statuses = ["חדש","ליצירת קשר","ביקור נקבע","בוקר","בבדיקה","במשא ומתן","מועמד מוביל","נחתם","נדחה"];
  const decisions = ["להתקדם","להמתין","לוותר"];

  return (
    <div className="space-y-4 animate-slide-up pb-8">
      <button onClick={() => navigate(`/properties/${id}`)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowRight className="w-4 h-4" />חזרה לנכס
      </button>

      <h1 className="text-xl font-bold">עריכת נכס</h1>

      {/* Status & Decision */}
      <Card>
        <CardHeader><CardTitle className="text-base">סטטוס והחלטה</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>סטטוס</Label>
            <Select value={form.status} onValueChange={v => set("status", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>החלטה</Label>
            <Select value={form.decision ?? ""} onValueChange={v => set("decision", v || null)}>
              <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>{decisions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Source & Contact */}
      <Card>
        <CardHeader><CardTitle className="text-base">מקור ואיש קשר</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>מקור</Label>
              <Select value={form.source ?? ""} onValueChange={v => set("source", v || null)}>
                <SelectTrigger><SelectValue placeholder="בחרו מקור" /></SelectTrigger>
                <SelectContent>
                  {sourceOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>קישור למודעה</Label>
              <div className="flex gap-1.5">
                <Input
                  type="url"
                  value={form.source_url ?? ""}
                  onChange={e => set("source_url", e.target.value || null)}
                  placeholder="https://..."
                  dir="ltr"
                  className="flex-1"
                />
                {form.source_url && (
                  <a href={form.source_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-md border border-border hover:bg-muted transition-colors shrink-0">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  </a>
                )}
              </div>
            </div>
          </div>
          {primaryContact && (
            <div className="border border-border/60 rounded-lg p-3 space-y-1">
              <p className="text-xs text-muted-foreground">איש קשר ראשי</p>
              <p className="text-sm font-medium">{primaryContact.full_name}</p>
              {primaryContact.phone && <p className="text-xs text-muted-foreground" dir="ltr">{primaryContact.phone}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">פרטים בסיסיים</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>כותרת</Label><Input value={form.title ?? ""} onChange={e => set("title", e.target.value)} /></div>
            <div className="space-y-1"><Label>חדרים</Label><Input type="number" value={numVal("rooms")} onChange={e => set("rooms", e.target.value ? Number(e.target.value) : null)} dir="ltr" /></div>
          </div>

          {/* Address Module */}
          <div className="border border-border/60 rounded-lg p-3 space-y-3">
            <p className="text-xs font-medium text-muted-foreground">כתובת</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>עיר</Label>
                <CityAutocomplete value={form.city ?? ""} cityCode={form.city_code ?? null} onChange={handleCityChange} />
              </div>
              <div className="space-y-1">
                <Label>רחוב</Label>
                <StreetAutocomplete cityCode={form.city_code ?? null} value={form.street ?? ""} streetCode={form.street_code ?? null} onChange={handleStreetChange} />
              </div>
              <div className="space-y-1"><Label>מספר בית</Label><Input value={form.house_number ?? ""} onChange={e => handleHouseNumberChange(e.target.value)} dir="ltr" /></div>
              <div className="space-y-1"><Label>שכונה</Label><Input value={form.neighborhood ?? ""} onChange={e => set("neighborhood", e.target.value)} /></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>חדרי שינה</Label><Input type="number" value={numVal("bedrooms")} onChange={e => set("bedrooms", e.target.value ? Number(e.target.value) : null)} dir="ltr" /></div>
            <div className="space-y-1"><Label>חדרי רחצה</Label><Input type="number" value={numVal("bathrooms")} onChange={e => set("bathrooms", e.target.value ? Number(e.target.value) : null)} dir="ltr" /></div>
            <div className="space-y-1"><Label>שטח (מ"ר)</Label><Input type="number" value={numVal("size_sqm")} onChange={e => set("size_sqm", e.target.value ? Number(e.target.value) : null)} dir="ltr" /></div>
            <div className="space-y-1"><Label>קומה</Label><Input type="number" value={numVal("floor")} onChange={e => set("floor", e.target.value ? Number(e.target.value) : null)} dir="ltr" /></div>
            <div className="space-y-1"><Label>סה"כ קומות</Label><Input type="number" value={numVal("total_floors_in_building")} onChange={e => set("total_floors_in_building", e.target.value ? Number(e.target.value) : null)} dir="ltr" /></div>
            <div className="space-y-1"><Label>תאריך כניסה</Label><Input type="date" value={form.entry_date ?? ""} onChange={e => set("entry_date", e.target.value || null)} dir="ltr" /></div>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <PropertyFeaturesSection form={form} set={set} numVal={numVal} boolVal={boolVal} />

      {/* Custom Fields */}
      {id && <CustomFieldsSection propertyId={id} />}

      {/* Ratings */}
      <Card>
        <CardHeader><CardTitle className="text-base">דירוגי מצב ואיכות (1-5)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          {[
            ["overall_condition_rating", "מצב כללי"], ["building_condition_rating", "מצב בניין"],
            ["hot_water_speed_rating", "מהירות מים חמים"], ["natural_light_rating", "אור טבעי"],
            ["quiet_rating", "שקט"], ["privacy_rating", "פרטיות"],
            ["ventilation_rating", "אוורור"], ["contract_flexibility_rating", "גמישות חוזה"],
            ["public_transport_rating", "תח\"צ"], ["daily_convenience_rating", "נוחות יומית"],
          ].map(([key, label]) => (
            <div key={key} className="space-y-1">
              <Label>{label}</Label>
              <Input type="number" min={1} max={5} value={numVal(key)} onChange={e => set(key, e.target.value ? Number(e.target.value) : null)} dir="ltr" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Environment */}
      <Card>
        <CardHeader><CardTitle className="text-base">סביבה</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[
            ["park_nearby", "גינה/פארק קרוב"], ["schools_nearby", "מוסדות חינוך"],
            ["near_main_road", "ליד כביש ראשי"],
          ].map(([key, label]) => (
            <div key={key} className="flex items-center justify-between py-2">
              <Label>{label}</Label>
              <YesNoSelector value={form[key]} onChange={v => set(key, v)} className="w-[130px]" />
            </div>
          ))}
          <div className="space-y-1">
            <Label>רעש מהרחוב (1-5)</Label>
            <Input type="number" min={1} max={5} value={numVal("noise_from_street")} onChange={e => set("noise_from_street", e.target.value ? Number(e.target.value) : null)} dir="ltr" />
          </div>
        </CardContent>
      </Card>

      {/* Financial */}
      <Card>
        <CardHeader><CardTitle className="text-base">פיננסי</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          {[
            ["monthly_rent", "שכירות חודשית"], ["asking_rent", "שכירות מבוקשת"],
            ["vaad_bayit", "ועד בית"], ["arnona_bimonthly", "ארנונה דו-חודשית"],
            ["electricity_estimate", "חשמל (הערכה)"], ["water_gas_estimate", "מים/גז (הערכה)"],
            ["parking_cost", "עלות חניה"], ["guarantee_amount", "סכום ערבות"],
          ].map(([key, label]) => (
            <div key={key} className="space-y-1">
              <Label>{label} (₪)</Label>
              <Input type="number" value={numVal(key)} onChange={e => set(key, e.target.value ? Number(e.target.value) : null)} dir="ltr" />
            </div>
          ))}
          <div className="space-y-1">
            <Label>משך חוזה (חודשים)</Label>
            <Input type="number" value={numVal("contract_duration_months")} onChange={e => set("contract_duration_months", e.target.value ? Number(e.target.value) : null)} dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>סוג ערבות</Label>
            <Input value={form.guarantee_type ?? ""} onChange={e => set("guarantee_type", e.target.value || null)} />
          </div>
          <div className="col-span-2 flex items-center justify-between py-2">
            <Label>אופציית הארכה</Label>
            <YesNoSelector value={form.has_extension_option} onChange={v => set("has_extension_option", v)} className="w-[130px]" />
          </div>
          <div className="col-span-2 flex items-center justify-between py-2">
            <Label>יציאה מוקדמת אפשרית</Label>
            <YesNoSelector value={form.early_exit_possible} onChange={v => set("early_exit_possible", v)} className="w-[130px]" />
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader><CardTitle className="text-base">הערות ופעולות</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1"><Label>הערות סיכום</Label><Textarea value={form.summary_notes ?? ""} onChange={e => set("summary_notes", e.target.value || null)} /></div>
          <div className="space-y-1"><Label>פעולה הבאה</Label><Input value={form.next_action ?? ""} onChange={e => set("next_action", e.target.value || null)} /></div>
          <div className="space-y-1"><Label>תאריך יעד</Label><Input type="date" value={form.next_action_due_date ?? ""} onChange={e => set("next_action_due_date", e.target.value || null)} dir="ltr" /></div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full h-12 text-base">
        {saving ? "שומר..." : "שמור שינויים"}
      </Button>
    </div>
  );
};

export default PropertyEdit;

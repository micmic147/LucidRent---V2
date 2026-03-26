import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logPropertyEvent } from "@/lib/activityLog";
import { invalidatePropertyList } from "@/lib/cacheInvalidation";
import { workspaceKeys } from "@/lib/queryKeys";
import { CONFIG_CACHE } from "@/lib/queryConfig";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { ArrowRight, CheckCircle2, Save, ArrowLeft } from "lucide-react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import CityAutocomplete from "@/components/address/CityAutocomplete";
import StreetAutocomplete from "@/components/address/StreetAutocomplete";
import PropertyFeaturesSection from "@/components/property/PropertyFeaturesSection";

const sourceOptions = [
  { value: "yad2", label: "יד2" },
  { value: "facebook", label: "פייסבוק" },
  { value: "madlan", label: "מדלן" },
  { value: "broker", label: "מתווך" },
  { value: "friend", label: "חבר/מכר" },
  { value: "sign", label: "שלט בבניין" },
  { value: "other", label: "אחר" },
];

type CustomFieldDef = {
  id: string;
  label_he: string;
  key_name: string;
  field_type: string;
  category: string;
  is_required: boolean;
  options_json: any;
  order_index: number;
};

type CustomFieldValue = {
  field_definition_id: string;
  value_text?: string | null;
  value_number?: number | null;
  value_boolean?: boolean | null;
  value_date?: string | null;
  value_json?: any;
};

const AddProperty = () => {
  const { user } = useAuth();
  const { workspaceId } = useWorkspaceContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [city, setCity] = useState("");
  const [cityCode, setCityCode] = useState<number | null>(null);
  const [street, setStreet] = useState("");
  const [streetCode, setStreetCode] = useState<number | null>(null);
  const [houseNumber, setHouseNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [rooms, setRooms] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [source, setSource] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [customValues, setCustomValues] = useState<Record<string, CustomFieldValue>>({});
  const [features, setFeatures] = useState<Record<string, any>>({});

  // Feature helpers for PropertyFeaturesSection
  const featureForm = features;
  const featureSet = (key: string, val: any) => setFeatures(f => ({ ...f, [key]: val }));
  const featureNumVal = (key: string) => features[key] ?? "";
  const featureBoolVal = (key: string) => features[key] === true;

  // Fetch custom fields for the add form (excluding built-in ones which are handled by PropertyFeaturesSection)
  const { data: customFields } = useQuery({
    queryKey: [...workspaceKeys.fieldDefinitions(workspaceId!), "add-form"],
    queryFn: async () => {
      const { data } = await (supabase
        .from("property_field_definitions")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .eq("is_active", true) as any)
        .eq("show_in_add_form", true)
        .eq("is_builtin", false)
        .order("order_index");
      return (data ?? []) as CustomFieldDef[];
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const handleCityChange = (name: string, code: number | null) => {
    setCity(name);
    setCityCode(code);
    setStreet("");
    setStreetCode(null);
  };

  const handleStreetChange = (name: string, code: number | null) => {
    setStreet(name);
    setStreetCode(code);
  };

  const buildAddress = () => {
    const parts = [street, houseNumber].filter(Boolean);
    return parts.join(" ") || null;
  };

  const updateCustomValue = (fieldId: string, updates: Partial<CustomFieldValue>) => {
    setCustomValues(prev => ({
      ...prev,
      [fieldId]: { ...prev[fieldId], field_definition_id: fieldId, ...updates },
    }));
  };

  const saveCustomFieldValues = async (propertyId: string) => {
    const entries = Object.entries(customValues).filter(([_, v]) => {
      return v.value_text || v.value_number != null || v.value_boolean != null || v.value_date || v.value_json;
    });
    if (entries.length === 0) return;

    for (const [fieldId, val] of entries) {
      await supabase.from("property_field_values").upsert({
        property_id: propertyId,
        field_definition_id: fieldId,
        value_text: val.value_text ?? null,
        value_number: val.value_number ?? null,
        value_boolean: val.value_boolean ?? null,
        value_date: val.value_date ?? null,
        value_json: val.value_json ?? null,
      } as any, { onConflict: "property_id,field_definition_id" });
    }
  };

  const handleSubmit = async (continueToEdit: boolean) => {
    if (!workspaceId || !user) {
      toast.error("שגיאת מערכת — נסו לרענן את הדף.");
      return;
    }
    if (!city.trim()) { toast.error("נא לבחור עיר"); return; }
    if (!rooms) { toast.error("נא למלא מספר חדרים"); return; }
    if (!monthlyRent) { toast.error("נא למלא שכירות חודשית"); return; }

    // Validate required custom fields
    if (customFields?.length) {
      for (const field of customFields) {
        if (!field.is_required) continue;
        const val = customValues[field.id];
        const isEmpty =
          !val ||
          (field.field_type === "boolean" && val.value_boolean == null) ||
          (field.field_type === "number" && val.value_number == null) ||
          (field.field_type === "date" && !val.value_date) ||
          (field.field_type === "multi_select" && (!Array.isArray(val.value_json) || val.value_json.length === 0)) ||
          (!["boolean", "number", "date", "multi_select"].includes(field.field_type) && !val.value_text);
        if (isEmpty) {
          toast.error(`נא למלא את השדה: ${field.label_he}`);
          return;
        }
      }
    }

    setSaving(true);

    let contactId: string | null = null;
    if (contactName.trim()) {
      const { data: contactData } = await supabase.from("contacts").insert({
        workspace_id: workspaceId,
        full_name: contactName,
        phone: contactPhone || null,
      }).select("id").single();
      contactId = contactData?.id ?? null;
    }

    const title = `${rooms} חד׳ ב${city}`;
    const address = buildAddress();

    const { data, error } = await supabase.from("properties").insert({
      workspace_id: workspaceId,
      created_by_user_id: user.id,
      title,
      address,
      city: city || null,
      city_code: cityCode,
      street: street || null,
      street_code: streetCode,
      house_number: houseNumber || null,
      neighborhood: neighborhood || null,
      rooms: rooms ? Number(rooms) : null,
      monthly_rent: monthlyRent ? Number(monthlyRent) : null,
      source: source || null,
      source_url: sourceUrl || null,
      primary_contact_id: contactId,
      status: "חדש",
      // Feature fields
      ...Object.fromEntries(
        Object.entries(features).filter(([_, v]) => v !== undefined && v !== "")
      ),
    }).select("id").single();

    if (error) {
      toast.error("שגיאה בהוספת הנכס");
      console.error(error);
      setSaving(false);
      return;
    }

    // Save custom field values
    if (data?.id) {
      await saveCustomFieldValues(data.id);
    }

    queryClient.invalidateQueries({ queryKey: ["properties"] });

    if (data?.id) {
      logPropertyEvent(workspaceId, data.id, "property_created", "הנכס נוסף למערכת", `${title}`, user.id);
    }

    // Fire-and-forget geocoding
    if (data?.id && (address || city)) {
      supabase.functions.invoke("geocode-address", {
        body: { propertyId: data.id, address, city },
      }).catch(() => {});
    }

    if (continueToEdit && data?.id) {
      toast.success("הנכס נוסף! ממשיכים לעריכה...");
      navigate(`/properties/${data.id}/edit`);
    } else {
      setSaved(true);
      setSavedId(data?.id ?? null);
      setTimeout(() => navigate("/properties"), 1200);
    }
    setSaving(false);
  };

  const renderCustomField = (field: CustomFieldDef) => {
    const val = customValues[field.id];
    const options = Array.isArray(field.options_json) ? field.options_json : [];

    switch (field.field_type) {
      case "boolean":
        return (
          <div className="flex items-center justify-between py-2">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <YesNoSelector
              value={val?.value_boolean ?? null}
              onChange={v => updateCustomValue(field.id, { value_boolean: v })}
              className="w-[130px]"
            />
          </div>
        );
      case "number":
        return (
          <div className="space-y-1.5">
            <Label className="text-sm">{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Input
              type="number"
              value={val?.value_number ?? ""}
              onChange={e => updateCustomValue(field.id, { value_number: e.target.value ? Number(e.target.value) : null })}
              dir="ltr"
              className="h-12"
            />
          </div>
        );
      case "date":
        return (
          <div className="space-y-1.5">
            <Label className="text-sm">{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Input
              type="date"
              value={val?.value_date ?? ""}
              onChange={e => updateCustomValue(field.id, { value_date: e.target.value || null })}
              dir="ltr"
              className="h-12"
            />
          </div>
        );
      case "long_text":
        return (
          <div className="space-y-1.5">
            <Label className="text-sm">{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Textarea
              value={val?.value_text ?? ""}
              onChange={e => updateCustomValue(field.id, { value_text: e.target.value || null })}
              rows={3}
            />
          </div>
        );
      case "single_select":
        return (
          <div className="space-y-1.5">
            <Label className="text-sm">{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Select value={val?.value_text ?? ""} onValueChange={v => updateCustomValue(field.id, { value_text: v || null })}>
              <SelectTrigger className="h-12"><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>
                {options.map((opt: any) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label_he}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      case "multi_select": {
        const selected: string[] = Array.isArray(val?.value_json) ? val.value_json : [];
        const toggle = (optVal: string) => {
          const next = selected.includes(optVal) ? selected.filter(s => s !== optVal) : [...selected, optVal];
          updateCustomValue(field.id, { value_json: next });
        };
        return (
          <div className="space-y-1.5">
            <Label className="text-sm">{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <div className="flex flex-wrap gap-1.5">
              {options.map((opt: any) => {
                const active = selected.includes(opt.value);
                return (
                  <Badge
                    key={opt.value}
                    variant={active ? "default" : "outline"}
                    className={`cursor-pointer transition-colors text-xs px-2.5 py-1 ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    onClick={() => toggle(opt.value)}
                  >
                    {opt.label_he}
                  </Badge>
                );
              })}
            </div>
          </div>
        );
      }
      default: // short_text
        return (
          <div className="space-y-1.5">
            <Label className="text-sm">{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Input
              value={val?.value_text ?? ""}
              onChange={e => updateCustomValue(field.id, { value_text: e.target.value || null })}
              className="h-12"
            />
          </div>
        );
    }
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-slide-up">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-success" />
        </div>
        <h2 className="text-lg font-bold text-foreground mb-1">הנכס נוסף בהצלחה!</h2>
        <p className="text-sm text-muted-foreground">מעביר לרשימת הנכסים...</p>
      </div>
    );
  }

  // Group custom fields by category
  const customFieldsByCategory = (customFields ?? []).reduce<Record<string, CustomFieldDef[]>>((acc, f) => {
    (acc[f.category] ??= []).push(f);
    return acc;
  }, {});

  return (
    <div className="animate-slide-up pb-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        חזרה
      </button>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>הוספה מהירה</CardTitle>
          <CardDescription>תפסו עכשיו, תשלימו אחר כך. רק הפרטים הבסיסיים.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-5">
            {/* Address Module */}
            <div className="border border-border/60 rounded-lg p-3 space-y-3">
              <p className="text-xs font-medium text-muted-foreground">כתובת</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm">עיר *</Label>
                  <CityAutocomplete value={city} cityCode={cityCode} onChange={handleCityChange} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">רחוב</Label>
                  <StreetAutocomplete cityCode={cityCode} value={street} streetCode={streetCode} onChange={handleStreetChange} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="houseNumber" className="text-sm">מספר בית</Label>
                  <Input id="houseNumber" placeholder="15" value={houseNumber} onChange={(e) => setHouseNumber(e.target.value)} dir="ltr" className="h-12" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="neighborhood" className="text-sm">שכונה</Label>
                  <Input id="neighborhood" placeholder="פלורנטין" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} className="h-12" />
                </div>
              </div>
            </div>

            {/* Rooms */}
            <div className="space-y-1.5">
              <Label className="text-sm">מספר חדרים *</Label>
              <Select value={rooms} onValueChange={setRooms}>
                <SelectTrigger className="h-12"><SelectValue placeholder="בחרו מספר חדרים" /></SelectTrigger>
                <SelectContent>
                  {[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7].map(n => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Cost */}
            <div className="space-y-1.5">
              <Label htmlFor="rent" className="text-sm">שכירות חודשית (₪) *</Label>
              <Input id="rent" type="number" placeholder="5,000" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} dir="ltr" className="h-12" />
            </div>

            {/* Source */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm">מקור</Label>
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger className="h-12"><SelectValue placeholder="בחרו מקור" /></SelectTrigger>
                  <SelectContent>
                    {sourceOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sourceUrl" className="text-sm">קישור למודעה</Label>
                <Input id="sourceUrl" type="url" placeholder="https://..." value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} dir="ltr" className="h-12" />
              </div>
            </div>

            {/* Contact */}
            <div className="border-t border-border pt-4">
              <p className="text-sm text-muted-foreground mb-3">איש קשר (אופציונלי)</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="contactName" className="text-sm">שם</Label>
                  <Input id="contactName" placeholder="שם המתווך/בעלים" value={contactName} onChange={(e) => setContactName(e.target.value)} className="h-12" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contactPhone" className="text-sm">טלפון</Label>
                  <Input id="contactPhone" type="tel" placeholder="050-1234567" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} dir="ltr" className="h-12" />
                </div>
              </div>
            </div>

            {/* Property Features (conditional sub-fields) */}
            <div className="border-t border-border pt-4">
              <PropertyFeaturesSection form={featureForm} set={featureSet} numVal={featureNumVal} boolVal={featureBoolVal} />
            </div>

            {/* Custom Fields */}
            {Object.entries(customFieldsByCategory).length > 0 && Object.entries(customFieldsByCategory).map(([cat, catFields]) => (
              <div key={cat} className="border-t border-border pt-4 space-y-3">
                <p className="text-xs font-medium text-muted-foreground">שדות מותאמים — {cat}</p>
                {catFields.map(field => (
                  <div key={field.id}>{renderCustomField(field)}</div>
                ))}
              </div>
            ))}

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-2">
              <Button type="button" onClick={() => handleSubmit(false)} className="w-full h-12 gap-2 text-base" disabled={saving}>
                <Save className="w-4 h-4" />
                {saving ? "שומר..." : "שמירה מהירה"}
              </Button>
              <Button type="button" variant="outline" onClick={() => handleSubmit(true)} className="w-full h-12 gap-2 text-base" disabled={saving}>
                <ArrowLeft className="w-4 h-4" />
                שמור והמשך לעריכה
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProperty;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logPropertyEvent } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, CheckCircle2, Save, ArrowLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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

  const handleCityChange = (name: string, code: number | null) => {
    setCity(name);
    setCityCode(code);
    // Clear street when city changes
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

  const handleSubmit = async (continueToEdit: boolean) => {
    if (!workspaceId || !user) {
      toast.error("שגיאת מערכת — נסו לרענן את הדף.");
      return;
    }
    if (!city.trim()) { toast.error("נא לבחור עיר"); return; }
    if (!rooms) { toast.error("נא למלא מספר חדרים"); return; }
    if (!monthlyRent) { toast.error("נא למלא שכירות חודשית"); return; }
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
      address: address,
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
    }).select("id").single();

    if (error) {
      toast.error("שגיאה בהוספת הנכס");
      console.error(error);
      setSaving(false);
      return;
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
      setTimeout(() => {
        navigate("/properties");
      }, 1200);
    }
    setSaving(false);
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
                  <CityAutocomplete
                    value={city}
                    cityCode={cityCode}
                    onChange={handleCityChange}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">רחוב</Label>
                  <StreetAutocomplete
                    cityCode={cityCode}
                    value={street}
                    streetCode={streetCode}
                    onChange={handleStreetChange}
                  />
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

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-2">
              <Button
                type="button"
                onClick={() => handleSubmit(false)}
                className="w-full h-12 gap-2 text-base"
                disabled={saving}
              >
                <Save className="w-4 h-4" />
                {saving ? "שומר..." : "שמירה מהירה"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit(true)}
                className="w-full h-12 gap-2 text-base"
                disabled={saving}
              >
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

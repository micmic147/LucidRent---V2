import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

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
  const { workspaceId } = useWorkspace();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [rooms, setRooms] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [source, setSource] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !user) return;
    setLoading(true);

    // Create contact if provided
    let contactId: string | null = null;
    if (contactName.trim()) {
      const { data: contactData } = await supabase.from("contacts").insert({
        workspace_id: workspaceId,
        full_name: contactName,
        phone: contactPhone || null,
      }).select("id").single();
      contactId = contactData?.id ?? null;
    }

    const title = `${rooms} חד׳ ב${city || address}`;

    const { error } = await supabase.from("properties").insert({
      workspace_id: workspaceId,
      created_by_user_id: user.id,
      title,
      address: address || null,
      city: city || null,
      rooms: rooms ? Number(rooms) : null,
      monthly_rent: monthlyRent ? Number(monthlyRent) : null,
      source: source || null,
      source_url: sourceUrl || null,
      primary_contact_id: contactId,
      status: "חדש",
    });

    if (error) {
      toast.error("שגיאה בהוספת הנכס");
      console.error(error);
    } else {
      toast.success("הנכס נוסף בהצלחה!");
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      navigate("/properties");
    }
    setLoading(false);
  };

  return (
    <div className="animate-slide-up">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        חזרה
      </button>

      <Card>
        <CardHeader>
          <CardTitle>הוספה מהירה</CardTitle>
          <CardDescription>הוסיפו דירה חדשה – רק הפרטים הבסיסיים. תוכלו להשלים אחר כך.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="city">עיר *</Label>
                <Input id="city" placeholder="תל אביב" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rooms">חדרים *</Label>
                <Input id="rooms" type="number" step="0.5" placeholder="3.5" value={rooms} onChange={(e) => setRooms(e.target.value)} required dir="ltr" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">כתובת *</Label>
              <Input id="address" placeholder="רחוב הרצל 15" value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rent">שכירות חודשית (₪) *</Label>
              <Input id="rent" type="number" placeholder="5,000" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} required dir="ltr" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>מקור</Label>
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger><SelectValue placeholder="בחרו מקור" /></SelectTrigger>
                  <SelectContent>
                    {sourceOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sourceUrl">קישור למודעה</Label>
                <Input id="sourceUrl" type="url" placeholder="https://..." value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} dir="ltr" />
              </div>
            </div>

            <div className="border-t border-border pt-4 mt-4">
              <p className="text-sm text-muted-foreground mb-3">איש קשר (אופציונלי)</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="contactName">שם</Label>
                  <Input id="contactName" placeholder="שם המתווך/בעלים" value={contactName} onChange={(e) => setContactName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">טלפון</Label>
                  <Input id="contactPhone" type="tel" placeholder="050-1234567" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} dir="ltr" />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "שומר..." : "הוסף נכס"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProperty;

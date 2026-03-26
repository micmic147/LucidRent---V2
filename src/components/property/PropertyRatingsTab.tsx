import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { toast } from "sonner";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const ratingFields = [
  { key: "gut_feeling_score", label: "תחושת בטן" },
  { key: "daily_life_fit_score", label: "התאמה לחיי יום-יום" },
  { key: "family_fit_personal_score", label: "התאמה למשפחה" },
  { key: "winter_fit_personal_score", label: "מוכנות לחורף" },
];

const StarRating = ({ value, onChange }: { value: number | null; onChange: (v: number) => void }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button" onClick={() => onChange(n)} className="p-0.5">
        <Star className={`w-5 h-5 ${n <= (value ?? 0) ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />
      </button>
    ))}
  </div>
);

const PropertyRatingsTab = ({ propertyId, workspaceId }: Props) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const { data: rating } = useQuery({
    queryKey: ["workspace", workspaceId, "user-rating", propertyId, user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("user_property_ratings")
        .select("*")
        .eq("property_id", propertyId)
        .eq("user_id", user!.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (rating) setForm({ ...rating });
    else setForm({ gut_feeling_score: null, daily_life_fit_score: null, family_fit_personal_score: null, winter_fit_personal_score: null, would_sign_today: null, personal_notes: "" });
  }, [rating]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const payload = {
      workspace_id: workspaceId,
      property_id: propertyId,
      user_id: user.id,
      gut_feeling_score: form.gut_feeling_score,
      daily_life_fit_score: form.daily_life_fit_score,
      family_fit_personal_score: form.family_fit_personal_score,
      winter_fit_personal_score: form.winter_fit_personal_score,
      would_sign_today: form.would_sign_today,
      personal_notes: form.personal_notes || null,
    };

    if (rating?.id) {
      await supabase.from("user_property_ratings").update(payload).eq("id", rating.id);
    } else {
      await supabase.from("user_property_ratings").insert(payload);
    }
    toast.success("הדירוג נשמר!");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "user-rating", propertyId] });
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">הדירוג האישי שלי</h3>

      <Card>
        <CardContent className="p-4 space-y-5">
          {ratingFields.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <Label className="text-sm">{label}</Label>
              <StarRating value={form[key]} onChange={v => setForm((f: any) => ({ ...f, [key]: v }))} />
            </div>
          ))}

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Label className="text-sm font-medium">הייתי חותם/ת היום?</Label>
            <YesNoSelector value={form.would_sign_today} onChange={v => setForm((f: any) => ({ ...f, would_sign_today: v }))} yesLabel="כן" noLabel="לא" className="w-[120px]" />
          </div>

          <div className="space-y-1">
            <Label className="text-sm">הערות אישיות</Label>
            <Textarea value={form.personal_notes ?? ""} onChange={e => setForm((f: any) => ({ ...f, personal_notes: e.target.value }))} placeholder="מה עוד חשוב לך לזכור..." />
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? "שומר..." : "שמור דירוג"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default PropertyRatingsTab;

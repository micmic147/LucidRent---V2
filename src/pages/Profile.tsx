import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { LogOut, User, Save, Phone, MapPin, StickyNote, Building2, X, Plus } from "lucide-react";
import { toast } from "sonner";

const ProfileSkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-7 w-24" />
    <Skeleton className="h-40 w-full rounded-xl" />
    <Skeleton className="h-32 w-full rounded-xl" />
    <Skeleton className="h-24 w-full rounded-xl" />
  </div>
);

const TagInput = ({
  tags,
  onAdd,
  onRemove,
  placeholder,
}: {
  tags: string[];
  onAdd: (tag: string) => void;
  onRemove: (index: number) => void;
  placeholder: string;
}) => {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onAdd(trimmed);
      setInput("");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="h-9"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
        />
        <Button type="button" size="sm" variant="outline" onClick={handleAdd} disabled={!input.trim()} className="h-9 gap-1 shrink-0">
          <Plus className="w-3.5 h-3.5" />
          הוסף
        </Button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <Badge key={i} variant="secondary" className="gap-1 text-xs px-2 py-1">
              {tag}
              <button type="button" onClick={() => onRemove(i)} className="hover:text-destructive transition-colors">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

const Profile = () => {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredCities, setPreferredCities] = useState<string[]>([]);
  const [preferredNeighborhoods, setPreferredNeighborhoods] = useState<string[]>([]);
  const [personalNotes, setPersonalNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["user", user?.id, "profile"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name, workspace_id, phone, preferred_cities, preferred_neighborhoods, personal_notes")
        .eq("user_id", user!.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  const { data: workspace } = useQuery({
    queryKey: ["workspace", profile?.workspace_id],
    queryFn: async () => {
      const { data } = await supabase
        .from("workspaces")
        .select("name")
        .eq("id", profile!.workspace_id!)
        .single();
      return data;
    },
    enabled: !!profile?.workspace_id,
  });

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || "");
      setPhone(profile.phone || "");
      setPreferredCities(profile.preferred_cities || []);
      setPreferredNeighborhoods(profile.preferred_neighborhoods || []);
      setPersonalNotes(profile.personal_notes || "");
    }
  }, [profile]);

  const hasChanges = profile && (
    displayName.trim() !== (profile.display_name || "") ||
    phone.trim() !== (profile.phone || "") ||
    JSON.stringify(preferredCities) !== JSON.stringify(profile.preferred_cities || []) ||
    JSON.stringify(preferredNeighborhoods) !== JSON.stringify(profile.preferred_neighborhoods || []) ||
    personalNotes.trim() !== (profile.personal_notes || "")
  );

  const handleSave = async () => {
    if (!user) return;

    // Input validation
    if (displayName.trim().length > 100) {
      toast.error("השם ארוך מדי (מקסימום 100 תווים)");
      return;
    }
    if (phone.trim().length > 20) {
      toast.error("מספר הטלפון ארוך מדי");
      return;
    }
    if (preferredCities.length > 20 || preferredNeighborhoods.length > 30) {
      toast.error("יותר מדי ערכים ברשימת המועדפים");
      return;
    }
    if (personalNotes.trim().length > 2000) {
      toast.error("הערות אישיות ארוכות מדי (מקסימום 2000 תווים)");
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim() || null,
        phone: phone.trim() || null,
        preferred_cities: preferredCities,
        preferred_neighborhoods: preferredNeighborhoods,
        personal_notes: personalNotes.trim() || null,
      })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast.error("שגיאה בשמירת הפרופיל");
    } else {
      toast.success("הפרופיל עודכן בהצלחה");
      queryClient.invalidateQueries({ queryKey: ["user", user.id, "profile"] });
    }
  };

  if (!user || profileLoading) return <ProfileSkeleton />;

  return (
    <div className="space-y-4 animate-slide-up" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">פרופיל אישי</h1>
        <Button onClick={handleSave} disabled={saving || !hasChanges} className="gap-1.5" size="sm">
          <Save className="w-4 h-4" />
          {saving ? "שומר..." : "שמור שינויים"}
        </Button>
      </div>

      {/* Section 1: Personal Details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            פרטים אישיים
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="displayName">שם תצוגה</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="הזינו את שמכם"
              className="h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label>אימייל</Label>
            <Input value={user.email || ""} disabled className="h-10 bg-muted/50" />
            <p className="text-[11px] text-muted-foreground">לא ניתן לשנות את כתובת האימייל</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              טלפון
            </Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="050-0000000"
              className="h-10"
              dir="ltr"
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Preferred Locations */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            אזורים מועדפים
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>ערים מועדפות</Label>
            <TagInput
              tags={preferredCities}
              onAdd={(t) => setPreferredCities((prev) => [...prev, t])}
              onRemove={(i) => setPreferredCities((prev) => prev.filter((_, idx) => idx !== i))}
              placeholder="הוסיפו עיר..."
            />
          </div>
          <div className="space-y-1.5">
            <Label>שכונות מועדפות</Label>
            <TagInput
              tags={preferredNeighborhoods}
              onAdd={(t) => setPreferredNeighborhoods((prev) => [...prev, t])}
              onRemove={(i) => setPreferredNeighborhoods((prev) => prev.filter((_, idx) => idx !== i))}
              placeholder="הוסיפו שכונה..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Personal Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-primary" />
            הערות אישיות
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={personalNotes}
            onChange={(e) => setPersonalNotes(e.target.value)}
            placeholder="העדפות אישיות, דברים חשובים לזכור..."
            className="min-h-[80px]"
          />
        </CardContent>
      </Card>

      {/* Section 4: Workspace Info */}
      {workspace && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              סביבת עבודה
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-3 rounded-lg bg-muted">
              <p className="font-medium text-sm">{workspace.name}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Section 5: Account */}
      <Button
        variant="outline"
        className="w-full gap-2 text-destructive hover:text-destructive"
        onClick={signOut}
      >
        <LogOut className="w-4 h-4" />
        התנתקות
      </Button>
    </div>
  );
};

export default Profile;

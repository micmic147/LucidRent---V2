import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, User, Save } from "lucide-react";
import { toast } from "sonner";

const ProfileSkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-7 w-24" />
    <Skeleton className="h-32 w-full rounded-xl" />
    <Skeleton className="h-10 w-full" />
  </div>
);

const Profile = () => {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name, workspace_id")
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
    if (profile?.display_name) setEditName(profile.display_name);
  }, [profile?.display_name]);

  const handleSaveName = async () => {
    if (!user || !editName.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: editName.trim() })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast.error("שגיאה בשמירת השם");
    } else {
      toast.success("השם עודכן בהצלחה");
      queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
    }
  };

  const isLoading = !user;
  if (isLoading) return <ProfileSkeleton />;

  return (
    <div className="space-y-4 animate-slide-up">
      <h1 className="text-xl font-bold">פרופיל</h1>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="displayName">שם תצוגה</Label>
            <div className="flex gap-2">
              <Input
                id="displayName"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                placeholder="הזינו את שמכם"
                className="h-10"
              />
              <Button
                size="sm"
                onClick={handleSaveName}
                disabled={saving || !editName.trim() || editName.trim() === profile?.display_name}
                className="gap-1 shrink-0 h-10"
              >
                <Save className="w-4 h-4" />
                {saving ? "שומר..." : "שמור"}
              </Button>
            </div>
          </div>
          {workspace && (
            <div className="p-3 rounded-lg bg-muted">
              <p className="text-xs text-muted-foreground">סביבת עבודה</p>
              <p className="font-medium text-sm">{workspace.name}</p>
            </div>
          )}
        </CardContent>
      </Card>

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

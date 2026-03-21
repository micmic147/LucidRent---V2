import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Building2, TrendingUp } from "lucide-react";

const Dashboard = () => {
  const { user } = useAuth();
  const { workspaceId } = useWorkspace();
  const navigate = useNavigate();

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("user_id", user!.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  const { data: properties } = useQuery({
    queryKey: ["properties-count", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("id, status")
        .eq("workspace_id", workspaceId!);
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const totalProperties = properties?.length ?? 0;
  const visitedCount = properties?.filter((p) => p.status === "visited").length ?? 0;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          שלום, {profile?.display_name || "משתמש"} 👋
        </h1>
        <p className="text-muted-foreground mt-1">בואו נמצא את הדירה המושלמת</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalProperties}</p>
              <p className="text-xs text-muted-foreground">נכסים במעקב</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{visitedCount}</p>
              <p className="text-xs text-muted-foreground">ביקורים</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Add Button */}
      <Button
        onClick={() => navigate("/properties/new")}
        className="w-full h-14 text-base gap-2"
        size="lg"
      >
        <Plus className="w-5 h-5" />
        הוסיפו נכס חדש
      </Button>

      {/* Empty state */}
      {totalProperties === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <Building2 className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground font-medium">עדיין אין נכסים</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              התחילו להוסיף דירות שאתם בודקים
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;

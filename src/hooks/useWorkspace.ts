import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useWorkspace = () => {
  const { user } = useAuth();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setWorkspaceId(null);
      setLoading(false);
      return;
    }

    const fetchWorkspace = async () => {
      const { data } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id)
        .eq("invitation_status", "accepted")
        .limit(1)
        .single();

      setWorkspaceId(data?.workspace_id ?? null);
      setLoading(false);
    };

    fetchWorkspace();
  }, [user]);

  return { workspaceId, loading };
};

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useWorkspace = () => {
  const { user } = useAuth();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspace = useCallback(async () => {
    if (!user) {
      setWorkspaceId(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Try to find existing membership
    const { data, error: fetchErr } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .eq("invitation_status", "accepted")
      .limit(1)
      .maybeSingle();

    if (data?.workspace_id) {
      setWorkspaceId(data.workspace_id);
      setLoading(false);
      return;
    }

    // Self-heal: call ensure_current_user_workspace RPC
    const { data: rpcData, error: rpcErr } = await supabase.rpc(
      "ensure_current_user_workspace" as any
    );

    if (rpcErr || !rpcData) {
      console.error("Failed to ensure workspace:", rpcErr);
      setError("לא הצלחנו ליצור סביבת עבודה. נסו לרענן את הדף.");
      setLoading(false);
      return;
    }

    setWorkspaceId(rpcData as string);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  return { workspaceId, loading, error, refresh: fetchWorkspace };
};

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

    // Always use RPC — it resolves pending invites, prefers profile workspace,
    // and creates a workspace as last resort
    const { data, error: rpcErr } = await supabase.rpc(
      "ensure_current_user_workspace" as any
    );

    if (rpcErr || !data) {
      console.error("Failed to ensure workspace:", rpcErr);
      setError("לא הצלחנו ליצור סביבת עבודה. נסו לרענן את הדף.");
      setLoading(false);
      return;
    }

    setWorkspaceId(data as string);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  return { workspaceId, loading, error, refresh: fetchWorkspace };
};

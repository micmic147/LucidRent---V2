import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { clearWorkspaceCache } from "@/lib/cacheInvalidation";

export const useWorkspace = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevWsRef = useRef<string | null>(null);

  const fetchWorkspace = useCallback(async () => {
    if (!user) {
      setWorkspaceId(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: rpcErr } = await supabase.rpc(
      "ensure_current_user_workspace" as any
    );

    if (rpcErr || !data) {
      console.error("Failed to ensure workspace:", rpcErr);
      setError("לא הצלחנו ליצור סביבת עבודה. נסו לרענן את הדף.");
      setLoading(false);
      return;
    }

    const newWsId = data as string;

    // Clear workspace-scoped cache when workspace changes
    if (prevWsRef.current && prevWsRef.current !== newWsId) {
      clearWorkspaceCache(queryClient);
    }
    prevWsRef.current = newWsId;

    setWorkspaceId(newWsId);
    setLoading(false);
  }, [user, queryClient]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  return { workspaceId, loading, error, refresh: fetchWorkspace };
};

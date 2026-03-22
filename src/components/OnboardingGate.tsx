import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const OnboardingGate = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "onboarding" | "completed">("loading");

  useEffect(() => {
    if (!user) return;
    const check = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("onboarding_step")
        .eq("user_id", user.id)
        .single();

      const step = (data as any)?.onboarding_step;
      if (step === "completed") {
        setStatus("completed");
      } else {
        setStatus("onboarding");
      }
    };
    check();
  }, [user]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">טוען...</div>;
  }

  if (status === "onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertTriangle, Plus } from "lucide-react";
import { toast } from "sonner";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const severityLabels: Record<string, { label: string; className: string }> = {
  low: { label: "נמוכה", className: "bg-muted text-muted-foreground" },
  medium: { label: "בינונית", className: "bg-warning/10 text-warning border-warning/30" },
  high: { label: "גבוהה", className: "bg-destructive/10 text-destructive border-destructive/30" },
  critical: { label: "קריטית", className: "bg-destructive text-destructive-foreground" },
};

const PropertyRedFlagsTab = ({ propertyId, workspaceId }: Props) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customDesc, setCustomDesc] = useState("");

  const { data: flags, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "red-flags", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_red_flags")
        .select("*")
        .eq("property_id", propertyId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const { data: templates } = useQuery({
    queryKey: ["red-flag-templates"],
    queryFn: async () => {
      const { data } = await supabase.from("red_flag_templates").select("*").eq("is_active", true).order("label_he");
      return data ?? [];
    },
  });

  const addFromTemplate = async (tpl: any) => {
    await supabase.from("property_red_flags").insert({
      workspace_id: workspaceId,
      property_id: propertyId,
      template_id: tpl.id,
      detected_by_user_id: user?.id,
      source: "manual",
      severity: tpl.default_severity,
      title_he: tpl.label_he,
      description_he: tpl.description_he,
    });
    toast.success("דגל נוסף!");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "red-flags", propertyId] });
    setDialogOpen(false);
  };

  const addCustom = async () => {
    if (!customTitle.trim()) return;
    await supabase.from("property_red_flags").insert({
      workspace_id: workspaceId,
      property_id: propertyId,
      detected_by_user_id: user?.id,
      source: "manual",
      severity: "medium",
      title_he: customTitle.trim(),
      description_he: customDesc.trim() || null,
    });
    toast.success("דגל נוסף!");
    setCustomTitle("");
    setCustomDesc("");
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "red-flags", propertyId] });
    setDialogOpen(false);
  };

  const toggleResolved = async (flag: any) => {
    await supabase.from("property_red_flags").update({ is_resolved: !flag.is_resolved }).eq("id", flag.id);
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "red-flags", propertyId] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">דגלים אדומים</h3>
        <div className="flex items-center gap-2">
          {(flags?.filter(f => !f.is_resolved).length ?? 0) > 0 && (
            <Badge variant="outline" className="text-destructive border-destructive/30">{flags!.filter(f => !f.is_resolved).length}</Badge>
          )}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="gap-1 h-7 text-xs">
                <Plus className="w-3 h-3" />הוסף דגל
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl" className="max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>הוסף דגל אדום</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">בחר מתבנית:</p>
                <div className="space-y-2 max-h-[40vh] overflow-y-auto">
                  {templates?.map(tpl => (
                    <button
                      key={tpl.id}
                      className="w-full text-right p-3 rounded-lg border border-border hover:bg-muted transition-colors"
                      onClick={() => addFromTemplate(tpl)}
                    >
                      <p className="text-sm font-medium">{tpl.label_he}</p>
                      {tpl.description_he && <p className="text-xs text-muted-foreground mt-0.5">{tpl.description_he}</p>}
                      <Badge variant="outline" className={`text-xs mt-1 ${severityLabels[tpl.default_severity]?.className ?? ""}`}>
                        {severityLabels[tpl.default_severity]?.label ?? tpl.default_severity}
                      </Badge>
                    </button>
                  ))}
                </div>
                <div className="border-t border-border pt-3 space-y-2">
                  <p className="text-sm text-muted-foreground">או הוסף דגל חופשי:</p>
                  <Input placeholder="כותרת הדגל" value={customTitle} onChange={e => setCustomTitle(e.target.value)} />
                  <Input placeholder="תיאור (אופציונלי)" value={customDesc} onChange={e => setCustomDesc(e.target.value)} />
                  <Button onClick={addCustom} className="w-full" size="sm" disabled={!customTitle.trim()}>הוסף</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading && <p className="text-center text-muted-foreground py-4">טוען...</p>}

      {!isLoading && flags?.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">לא נמצאו דגלים אדומים 👍</p>
          </CardContent>
        </Card>
      )}

      {flags?.map((flag) => {
        const sev = severityLabels[flag.severity] ?? severityLabels.medium;
        return (
          <Card key={flag.id} className={flag.is_resolved ? "opacity-60" : ""}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 flex-1">
                  <p className={`text-sm font-medium ${flag.is_resolved ? "line-through" : ""}`}>{flag.title_he}</p>
                  {flag.description_he && <p className="text-xs text-muted-foreground">{flag.description_he}</p>}
                  {flag.is_resolved && <p className="text-xs text-success">✓ טופל</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={sev.className}>{sev.label}</Badge>
                  <YesNoSelector value={flag.is_resolved} onChange={() => toggleResolved(flag)} yesLabel="טופל" noLabel="לא" className="w-[110px]" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default PropertyRedFlagsTab;

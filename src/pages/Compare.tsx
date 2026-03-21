import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { GitCompare } from "lucide-react";

const Compare = () => {
  const { workspaceId } = useWorkspace();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: properties } = useQuery({
    queryKey: ["properties", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("final_match_score", { ascending: false, nullsFirst: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 5 ? [...prev, id] : prev
    );
  };

  const selected = (properties ?? []).filter((p) => selectedIds.includes(p.id));
  const fmt = (v: number | null) => (v != null ? `₪${Number(v).toLocaleString()}` : "—");
  const boolHe = (v: boolean | null) => (v === true ? "✓" : v === false ? "✗" : "—");

  const rows = [
    { label: "שכירות", get: (p: any) => fmt(p.monthly_rent) },
    { label: "עלות אמיתית", get: (p: any) => fmt(p.true_monthly_cost) },
    { label: "חדרים", get: (p: any) => p.rooms ?? "—" },
    { label: 'שטח (מ"ר)', get: (p: any) => p.size_sqm ?? "—" },
    { label: "קומה", get: (p: any) => (p.floor != null ? `${p.floor}` : "—") },
    { label: 'ממ"ד', get: (p: any) => boolHe(p.has_mamad) },
    { label: "מעלית", get: (p: any) => boolHe(p.has_elevator) },
    { label: "חניה", get: (p: any) => boolHe(p.has_parking) },
    { label: "ציון כללי", get: (p: any) => (p.final_match_score != null ? Math.round(p.final_match_score) : "—") },
    { label: "ציון חורף", get: (p: any) => (p.winter_score != null ? Math.round(p.winter_score) : "—") },
    { label: "ציון משפחה", get: (p: any) => (p.family_score != null ? Math.round(p.family_score) : "—") },
    { label: "סיכון", get: (p: any) => (p.risk_score != null ? Math.round(p.risk_score) : "—") },
    { label: "דגלים אדומים", get: (p: any) => p.red_flag_count ?? 0 },
  ];

  return (
    <div className="space-y-4 animate-slide-up">
      <h1 className="text-xl font-bold">השוואת דירות</h1>

      {selected.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <GitCompare className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">בחרו 2-5 דירות מהרשימה למטה להשוואה</p>
          </CardContent>
        </Card>
      )}

      {selected.length >= 2 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="text-right p-2 bg-muted font-medium text-muted-foreground sticky right-0 z-10">קריטריון</th>
                {selected.map((p) => (
                  <th key={p.id} className="p-2 bg-muted font-medium text-center min-w-[120px]">
                    <div className="truncate">{p.city || p.address || p.title}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border">
                  <td className="p-2 text-muted-foreground sticky right-0 bg-background z-10">{row.label}</td>
                  {selected.map((p) => (
                    <td key={p.id} className="p-2 text-center font-medium">{row.get(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">בחרו דירות ({selectedIds.length}/5):</p>
        {(properties ?? []).map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
            <Checkbox checked={selectedIds.includes(p.id)} onCheckedChange={() => toggleSelect(p.id)} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.city} · {p.rooms ? `${p.rooms} חד׳` : ""} · {p.monthly_rent ? `₪${Number(p.monthly_rent).toLocaleString()}` : ""}</p>
            </div>
            {p.final_match_score != null && (
              <Badge variant="outline">{Math.round(p.final_match_score)}</Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Compare;

import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { GitCompare, AlertTriangle } from "lucide-react";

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

  const { data: prefs } = useQuery({
    queryKey: ["workspace-preferences", workspaceId],
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId!).single();
      return data;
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

  type Row = { label: string; get: (p: any) => any; higherIsBetter?: boolean; isNumeric?: boolean; isBoolean?: boolean };

  const rows: Row[] = [
    { label: "שכירות", get: (p) => p.monthly_rent, higherIsBetter: false, isNumeric: true },
    { label: "עלות אמיתית", get: (p) => p.true_monthly_cost, higherIsBetter: false, isNumeric: true },
    { label: "חדרים", get: (p) => p.rooms, higherIsBetter: true, isNumeric: true },
    { label: 'שטח (מ"ר)', get: (p) => p.size_sqm, higherIsBetter: true, isNumeric: true },
    { label: "קומה", get: (p) => p.floor, isNumeric: true },
    { label: 'ממ"ד', get: (p) => p.has_mamad, isBoolean: true },
    { label: "מעלית", get: (p) => p.has_elevator, isBoolean: true },
    { label: "חניה", get: (p) => p.has_parking, isBoolean: true },
    { label: "ציון כללי", get: (p) => p.final_match_score, higherIsBetter: true, isNumeric: true },
    { label: "ציון חורף", get: (p) => p.winter_score, higherIsBetter: true, isNumeric: true },
    { label: "ציון משפחה", get: (p) => p.family_score, higherIsBetter: true, isNumeric: true },
    { label: "סיכון", get: (p) => p.risk_score, higherIsBetter: false, isNumeric: true },
    { label: "דגלים אדומים", get: (p) => p.red_flag_count ?? 0, higherIsBetter: false, isNumeric: true },
    { label: "תקציב", get: (p) => p.within_budget_status },
  ];

  const getBestWorst = (row: Row) => {
    if (!row.isNumeric || row.higherIsBetter === undefined) return { best: -1, worst: -1 };
    const vals = selected.map((p, i) => ({ i, v: row.get(p) })).filter(x => x.v != null);
    if (vals.length < 2) return { best: -1, worst: -1 };
    const sorted = [...vals].sort((a, b) => a.v - b.v);
    if (row.higherIsBetter) return { best: sorted[sorted.length - 1].i, worst: sorted[0].i };
    return { best: sorted[0].i, worst: sorted[sorted.length - 1].i };
  };

  const hardFailCheck = (p: any): string[] => {
    if (!prefs) return [];
    const fails: string[] = [];
    if (prefs.mamad_required && p.has_mamad === false) fails.push('ממ"ד');
    if (prefs.elevator_required && p.has_elevator === false) fails.push("מעלית");
    if (prefs.parking_required && p.has_parking === false) fails.push("חניה");
    if (p.within_budget_status === "מעל התקציב") fails.push("תקציב");
    return fails;
  };

  const budgetClass = (status: string | null) =>
    status === "במסגרת התקציב" ? "text-success" :
    status === "גבולי" ? "text-warning" :
    status === "מעל התקציב" ? "text-destructive" : "";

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
        <>
          {/* Hard constraint warnings */}
          {selected.some(p => hardFailCheck(p).length > 0) && (
            <div className="flex flex-wrap gap-2">
              {selected.map((p, i) => {
                const fails = hardFailCheck(p);
                return fails.length > 0 ? (
                  <Badge key={i} variant="outline" className="text-destructive border-destructive/30 gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {p.title}: {fails.join(", ")}
                  </Badge>
                ) : null;
              })}
            </div>
          )}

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
                {rows.map((row) => {
                  const { best, worst } = getBestWorst(row);
                  return (
                    <tr key={row.label} className="border-b border-border">
                      <td className="p-2 text-muted-foreground sticky right-0 bg-background z-10">{row.label}</td>
                      {selected.map((p, i) => {
                        const val = row.get(p);
                        const isBest = i === best;
                        const isWorst = i === worst;
                        const display = row.isBoolean ? boolHe(val) :
                          row.isNumeric ? (val != null ? (row.label.includes("שכירות") || row.label.includes("עלות") ? fmt(val) : Math.round(val)) : "—") :
                          val ?? "—";
                        return (
                          <td key={p.id} className={`p-2 text-center font-medium ${
                            isBest ? "bg-success/10 text-success" : isWorst ? "bg-destructive/10 text-destructive" : ""
                          } ${row.label === "תקציב" ? budgetClass(val as string) : ""}`}>
                            {display}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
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
              <Badge variant="outline" className="font-bold">{Math.round(p.final_match_score)}</Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Compare;

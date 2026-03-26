import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useState, Fragment, useMemo } from "react";
import { GitCompare, AlertTriangle, Star, TrendingDown, HelpCircle, CheckCircle2, Lightbulb, Download } from "lucide-react";
import { generateComparisonInsights } from "@/lib/scoring";
import { budgetLabel } from "@/lib/constants";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { workspaceKeys } from "@/lib/queryKeys";
import { WORKSPACE_DATA_CACHE, CONFIG_CACHE } from "@/lib/queryConfig";

type Property = Record<string, any>;

const Compare = () => {
  const { workspaceId } = useWorkspaceContext();
  const { user } = useAuth();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: properties } = useQuery({
    queryKey: workspaceKeys.properties(workspaceId),
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("final_match_score", { ascending: false, nullsFirst: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
    ...WORKSPACE_DATA_CACHE,
  });

  const { data: prefs } = useQuery({
    queryKey: workspaceKeys.preferences(workspaceId),
    queryFn: async () => {
      const { data } = await supabase.from("workspace_preferences").select("*").eq("workspace_id", workspaceId!).single();
      return data;
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const { data: ratings } = useQuery({
    queryKey: workspaceKeys.ratings(workspaceId),
    queryFn: async () => {
      const { data } = await supabase.from("user_property_ratings").select("*").eq("workspace_id", workspaceId!);
      return data ?? [];
    },
    enabled: !!workspaceId,
    ...WORKSPACE_DATA_CACHE,
  });

  const { data: memberProfiles } = useQuery({
    queryKey: workspaceKeys.memberProfiles(workspaceId),
    queryFn: async () => {
      const { data: members } = await supabase.from("workspace_members").select("user_id").eq("workspace_id", workspaceId!);
      if (!members?.length) return [];
      const userIds = members.map(m => m.user_id);
      const { data: profiles } = await supabase.from("profiles").select("user_id, display_name").in("user_id", userIds);
      return profiles ?? [];
    },
    enabled: !!workspaceId,
  });

  // Custom comparable fields
  const { data: customFieldDefs } = useQuery({
    queryKey: ["field-definitions-comparison", workspaceId],
    queryFn: async () => {
      const { data } = await (supabase
        .from("property_field_definitions")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .eq("is_active", true) as any)
        .eq("show_in_comparison", true)
        .order("order_index");
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const { data: customFieldValues } = useQuery({
    queryKey: ["field-values-comparison", selectedIds],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_field_values")
        .select("*")
        .in("property_id", selectedIds);
      return data ?? [];
    },
    enabled: selectedIds.length > 0,
  });

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 5 ? [...prev, id] : prev
    );
  };

  const selected = (properties ?? []).filter(p => selectedIds.includes(p.id));
  const fmt = (v: number | null) => (v != null ? `₪${Number(v).toLocaleString()}` : "—");
  const num = (v: number | null) => (v != null ? String(Math.round(Number(v))) : "—");
  const boolHe = (v: boolean | null) => (v === true ? "✓" : v === false ? "✗" : "—");
  const ratingOf = (v: number | null) => (v != null ? `${v}/5` : "—");

  type RowGroup = { groupLabel: string; rows: Row[] };
  type Row = {
    label: string;
    get: (p: Property) => any;
    format?: "currency" | "number" | "boolean" | "text" | "rating";
    higherIsBetter?: boolean;
  };

  const groups: RowGroup[] = [
    {
      groupLabel: "פרטים בסיסיים",
      rows: [
        { label: "עיר", get: p => p.city, format: "text" },
        { label: "שכונה", get: p => p.neighborhood, format: "text" },
        { label: "סטטוס", get: p => p.status, format: "text" },
        { label: "החלטה", get: p => p.decision, format: "text" },
        { label: "שכירות", get: p => p.monthly_rent, format: "currency", higherIsBetter: false },
        { label: "עלות אמיתית", get: p => p.true_monthly_cost, format: "currency", higherIsBetter: false },
        { label: "חדרים", get: p => p.rooms, format: "number", higherIsBetter: true },
        { label: 'שטח (מ"ר)', get: p => p.size_sqm, format: "number", higherIsBetter: true },
        { label: "קומה", get: p => p.floor, format: "number" },
        { label: "תאריך כניסה", get: p => p.entry_date ? new Date(p.entry_date).toLocaleDateString("he-IL") : null, format: "text" },
      ],
    },
    {
      groupLabel: "דרישות והתאמה",
      rows: [
        { label: 'ממ"ד', get: p => p.has_mamad, format: "boolean" },
        { label: "מעלית", get: p => p.has_elevator, format: "boolean" },
        { label: "חניה", get: p => p.has_parking, format: "boolean" },
        { label: "אמבטיה", get: p => p.has_bathtub, format: "boolean" },
        { label: "סורגים", get: p => p.has_bars, format: "boolean" },
        { label: 'מרפסת (מ"ר)', get: p => p.balcony_sqm, format: "number", higherIsBetter: true },
        { label: "מדרגות", get: p => p.steps_to_entrance, format: "number", higherIsBetter: false },
      ],
    },
    {
      groupLabel: "איכות מגורים",
      rows: [
        { label: "אור טבעי", get: p => p.natural_light_rating, format: "rating", higherIsBetter: true },
        { label: "שקט", get: p => p.quiet_rating, format: "rating", higherIsBetter: true },
        { label: "פרטיות", get: p => p.privacy_rating, format: "rating", higherIsBetter: true },
        { label: "אוורור", get: p => p.ventilation_rating, format: "rating", higherIsBetter: true },
        { label: "נוחות יומיומית", get: p => p.daily_convenience_rating, format: "rating", higherIsBetter: true },
      ],
    },
    {
      groupLabel: "ציונים",
      rows: [
        { label: "ציון חורף", get: p => p.winter_score, format: "number", higherIsBetter: true },
        { label: "ציון משפחה", get: p => p.family_score, format: "number", higherIsBetter: true },
        { label: "סיכון", get: p => p.risk_score, format: "number", higherIsBetter: false },
        { label: "ציון כללי", get: p => p.final_match_score, format: "number", higherIsBetter: true },
        { label: "תקציב", get: p => p.within_budget_status, format: "text" },
        { label: "דגלים אדומים", get: p => p.red_flag_count ?? 0, format: "number", higherIsBetter: false },
        { label: "השלמת מידע", get: p => p.data_completion_percent, format: "number", higherIsBetter: true },
      ],
    },
  ];

  const getBestWorst = (row: Row) => {
    if (row.higherIsBetter === undefined || row.format === "text" || row.format === "boolean") return { best: -1, worst: -1 };
    const vals = selected.map((p, i) => ({ i, v: row.get(p) })).filter(x => x.v != null && !isNaN(Number(x.v)));
    if (vals.length < 2) return { best: -1, worst: -1 };
    const sorted = [...vals].sort((a, b) => Number(a.v) - Number(b.v));
    return row.higherIsBetter
      ? { best: sorted[sorted.length - 1].i, worst: sorted[0].i }
      : { best: sorted[0].i, worst: sorted[sorted.length - 1].i };
  };

  const formatValue = (val: any, format?: string) => {
    if (val == null) return "—";
    switch (format) {
      case "currency": return fmt(Number(val));
      case "number": return num(Number(val));
      case "boolean": return boolHe(val);
      case "rating": return ratingOf(Number(val));
      default: return String(val);
    }
  };

  const hardFailCheck = (p: Property): string[] => {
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

  // Decision support summary
  const strongest = selected.length >= 2
    ? selected.reduce((a, b) => (Number(a.final_match_score ?? 0) >= Number(b.final_match_score ?? 0) ? a : b))
    : null;
  const riskiest = selected.length >= 2
    ? selected.reduce((a, b) => (Number(a.risk_score ?? 0) >= Number(b.risk_score ?? 0) ? a : b))
    : null;
  const failingHard = selected.filter(p => hardFailCheck(p).length > 0);
  const needMoreData = selected.filter(p => (p.data_completion_percent ?? 0) < 40);

  // Personal ratings section
  const getUserName = (userId: string) => {
    if (userId === user?.id) return "את/ה";
    const profile = (memberProfiles ?? []).find(p => p.user_id === userId);
    return profile?.display_name || "שותף/ה";
  };

  const uniqueRaterIds = [...new Set((ratings ?? []).filter(r => selectedIds.includes(r.property_id)).map(r => r.user_id))];

  const exportComparison = () => {
    if (selected.length < 2) return;
    const rows: Record<string, any>[] = [];
    groups.forEach(group => {
      group.rows.forEach(row => {
        const r: Record<string, any> = { "קריטריון": row.label };
        selected.forEach(p => { r[p.title] = formatValue(row.get(p), row.format); });
        rows.push(r);
      });
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "השוואה");
    XLSX.writeFile(wb, "lucidrent-comparison.xlsx");
    toast.success("הקובץ יורד...");
  };

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">השוואת דירות</h1>
        {selected.length >= 2 && (
          <Button size="sm" variant="outline" onClick={exportComparison} className="gap-1">
            <Download className="w-4 h-4" />ייצוא
          </Button>
        )}
      </div>

      {selected.length === 0 && (
        <Card className="border-dashed border-2">
          <CardContent className="p-8 text-center">
            <GitCompare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-lg font-semibold text-foreground">בחרו דירות להשוואה</p>
            <p className="text-sm text-muted-foreground mt-1">סמנו 2-5 דירות מהרשימה למטה כדי להשוות ביניהן</p>
          </CardContent>
        </Card>
      )}

      {selected.length === 1 && (
        <Card className="border-dashed">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">בחרו לפחות דירה אחת נוספת להשוואה</p>
          </CardContent>
        </Card>
      )}

      {/* Hard constraint warnings */}
      {selected.length >= 2 && failingHard.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {failingHard.map(p => (
            <Badge key={p.id} variant="outline" className="text-destructive border-destructive/30 gap-1">
              <AlertTriangle className="w-3 h-3" />
              {p.title}: {hardFailCheck(p).join(", ")}
            </Badge>
          ))}
        </div>
      )}

      {selected.length >= 1 && (
        <div className="overflow-x-auto -mx-4 px-4">
          <table className="w-full text-sm border-collapse min-w-[400px]">
            {groups.map(group => (
              <tbody key={group.groupLabel}>
                <tr>
                  <td colSpan={selected.length + 1} className="pt-4 pb-1 px-2">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wide">{group.groupLabel}</span>
                  </td>
                </tr>
                <tr>
                  <th className="text-right p-2 bg-muted font-medium text-muted-foreground text-xs sticky right-0 z-10">קריטריון</th>
                  {selected.map(p => (
                    <th key={p.id} className="p-2 bg-muted font-medium text-center min-w-[110px] text-xs">
                      <div className="truncate">{p.title}</div>
                    </th>
                  ))}
                </tr>
                {group.rows.map(row => {
                  const { best, worst } = getBestWorst(row);
                  return (
                    <tr key={row.label} className="border-b border-border/50">
                      <td className="p-2 text-muted-foreground text-xs sticky right-0 bg-background z-10">{row.label}</td>
                      {selected.map((p, i) => {
                        const val = row.get(p);
                        const isBest = i === best && selected.length >= 2;
                        const isWorst = i === worst && selected.length >= 2;
                        return (
                          <td key={p.id} className={`p-2 text-center text-xs font-medium ${
                            isBest ? "bg-success/10 text-success" : isWorst ? "bg-destructive/10 text-destructive" : ""
                          } ${row.label === "תקציב" ? budgetClass(val as string) : ""}`}>
                            {formatValue(val, row.format)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            ))}

            {/* Custom Comparable Fields */}
            {(customFieldDefs ?? []).length > 0 && selected.length >= 1 && (
              <tbody>
                <tr>
                  <td colSpan={selected.length + 1} className="pt-4 pb-1 px-2">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wide">שדות מותאמים</span>
                  </td>
                </tr>
                <tr>
                  <th className="text-right p-2 bg-muted font-medium text-muted-foreground text-xs sticky right-0 z-10">קריטריון</th>
                  {selected.map(p => (
                    <th key={p.id} className="p-2 bg-muted font-medium text-center min-w-[110px] text-xs">
                      <div className="truncate">{p.title}</div>
                    </th>
                  ))}
                </tr>
                {(customFieldDefs ?? []).map((fd: any) => (
                  <tr key={fd.id} className="border-b border-border/50">
                    <td className="p-2 text-muted-foreground text-xs sticky right-0 bg-background z-10">{fd.label_he}</td>
                    {selected.map(p => {
                      const fv = (customFieldValues ?? []).find((v: any) => v.property_id === p.id && v.field_definition_id === fd.id);
                      let display = "—";
                      if (fv) {
                        if (fd.field_type === "boolean") display = fv.value_boolean === true ? "✓" : fv.value_boolean === false ? "✗" : "—";
                        else if (fd.field_type === "number") display = fv.value_number != null ? String(fv.value_number) : "—";
                        else if (fd.field_type === "date") display = fv.value_date ? new Date(fv.value_date).toLocaleDateString("he-IL") : "—";
                        else if (fd.field_type === "multi_select") display = Array.isArray(fv.value_json) ? fv.value_json.join(", ") : "—";
                        else display = fv.value_text || "—";
                      }
                      return (
                        <td key={p.id} className="p-2 text-center text-xs font-medium">{display}</td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            )}

            {/* Personal Ratings */}
            {uniqueRaterIds.length > 0 && selected.length >= 2 && (
              <tbody>
                <tr>
                  <td colSpan={selected.length + 1} className="pt-4 pb-1 px-2">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wide">דירוגים אישיים</span>
                  </td>
                </tr>
                {uniqueRaterIds.map(userId => (
                  <Fragment key={userId}>
                    <tr className="border-b border-border/50">
                      <td className="p-2 text-muted-foreground text-xs sticky right-0 bg-background z-10">
                        תחושת בטן ({getUserName(userId)})
                      </td>
                      {selected.map(p => {
                        const r = (ratings ?? []).find(r => r.property_id === p.id && r.user_id === userId);
                        return (
                          <td key={p.id} className="p-2 text-center text-xs font-medium">
                            {r?.gut_feeling_score ? `${r.gut_feeling_score}/5` : "—"}
                          </td>
                        );
                      })}
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="p-2 text-muted-foreground text-xs sticky right-0 bg-background z-10">
                        חותם/ת היום? ({getUserName(userId)})
                      </td>
                      {selected.map(p => {
                        const r = (ratings ?? []).find(r => r.property_id === p.id && r.user_id === userId);
                        return (
                          <td key={p.id} className={`p-2 text-center text-xs font-medium ${
                            r?.would_sign_today === true ? "text-success" : r?.would_sign_today === false ? "text-destructive" : ""
                          }`}>
                            {boolHe(r?.would_sign_today ?? null)}
                          </td>
                        );
                      })}
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            )}
          </table>
        </div>
      )}

      {/* Decision Support Summary */}
      {selected.length >= 2 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-primary" />סיכום השוואה
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {strongest && strongest.final_match_score != null && (
              <div className="flex items-start gap-2">
                <Star className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span><strong>הכי חזקה:</strong> {strongest.title} (ציון {Math.round(Number(strongest.final_match_score))})</span>
              </div>
            )}
            {riskiest && Number(riskiest.risk_score ?? 0) > 0 && (
              <div className="flex items-start gap-2">
                <TrendingDown className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                <span><strong>הכי מסוכנת:</strong> {riskiest.title} (סיכון {Math.round(Number(riskiest.risk_score))})</span>
              </div>
            )}
            {failingHard.length > 0 && (
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                <span><strong>נפסלות בגלל תנאי חובה:</strong> {failingHard.map(p => p.title).join(", ")}</span>
              </div>
            )}
            {needMoreData.length > 0 && (
              <div className="flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
                <span><strong>דורשות עוד מידע:</strong> {needMoreData.map(p => p.title).join(", ")}</span>
              </div>
            )}
            {failingHard.length === 0 && needMoreData.length === 0 && (
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span>כל הדירות עומדות בתנאי חובה ויש מספיק מידע להחלטה</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Comparison Insights */}
      {selected.length >= 2 && (() => {
        const insights = generateComparisonInsights(selected, prefs);
        if (insights.length === 0) return null;
        return (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-warning" />תובנות השוואה
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {insights.map((insight, i) => (
                <p key={i} className="text-sm flex items-start gap-2">
                  <span className="text-primary mt-0.5 shrink-0">•</span>
                  {insight}
                </p>
              ))}
            </CardContent>
          </Card>
        );
      })()}

      {/* Property Selector */}
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">בחרו דירות ({selectedIds.length}/5):</p>
        {(properties ?? []).map(p => (
          <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
            <Checkbox checked={selectedIds.includes(p.id)} onCheckedChange={() => toggleSelect(p.id)} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{p.title}</p>
              <p className="text-xs text-muted-foreground">
                {p.city} · {p.rooms ? `${p.rooms} חד׳` : ""} · {p.monthly_rent ? `₪${Number(p.monthly_rent).toLocaleString()}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(p.red_flag_count ?? 0) > 0 && (
                <Badge variant="outline" className="text-destructive border-destructive/30 text-xs">
                  <AlertTriangle className="w-3 h-3" />
                </Badge>
              )}
              {p.within_budget_status === "מעל התקציב" && (
                <Badge variant="outline" className="text-warning border-warning/30 text-xs">מעל</Badge>
              )}
              {p.final_match_score != null && (
                <Badge variant="outline" className="font-bold">{Math.round(Number(p.final_match_score))}</Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Compare;

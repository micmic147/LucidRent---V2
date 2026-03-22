import { useState } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowRight, Plus, Lock, Eye, EyeOff, ArrowUp, ArrowDown, Trash2, Settings2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

type FieldDef = {
  id: string;
  workspace_id: string;
  label_he: string;
  key_name: string;
  field_type: string;
  category: string;
  is_required: boolean;
  is_visible: boolean;
  is_active: boolean;
  is_comparable: boolean;
  is_filterable: boolean;
  affects_scoring: boolean;
  order_index: number;
  options_json: any;
  is_builtin: boolean;
};

const FIELD_TYPES: { value: string; label: string }[] = [
  { value: "boolean", label: "כן / לא" },
  { value: "number", label: "מספר" },
  { value: "short_text", label: "טקסט קצר" },
  { value: "long_text", label: "טקסט ארוך" },
  { value: "single_select", label: "בחירה בודדת" },
  { value: "multi_select", label: "בחירה מרובה" },
  { value: "date", label: "תאריך" },
];

const CATEGORIES = ["כללי", "מאפיינים", "סביבה", "פיננסי", "איכות"];

const fieldTypeLabel = (t: string) => FIELD_TYPES.find(f => f.value === t)?.label ?? t;

const FieldSettings = () => {
  const navigate = useNavigate();
  const { workspaceId } = useWorkspaceContext();
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [newField, setNewField] = useState({
    label_he: "",
    key_name: "",
    field_type: "short_text",
    category: "כללי",
    is_required: false,
    is_comparable: false,
    is_filterable: false,
    options_text: "",
  });

  const { data: fields, isLoading } = useQuery({
    queryKey: ["field-definitions", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_field_definitions")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("order_index", { ascending: true });
      return (data ?? []) as FieldDef[];
    },
    enabled: !!workspaceId,
  });

  const generateKeyName = (label: string) => {
    return "custom_" + label
      .replace(/[^\u0590-\u05FFa-zA-Z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .substring(0, 30)
      .toLowerCase() || "field_" + Date.now();
  };

  const handleAddField = async () => {
    if (!newField.label_he.trim() || !workspaceId) return;

    const keyName = newField.key_name.trim() || generateKeyName(newField.label_he);
    const maxOrder = Math.max(0, ...(fields ?? []).map(f => f.order_index));

    let optionsJson = null;
    if ((newField.field_type === "single_select" || newField.field_type === "multi_select") && newField.options_text.trim()) {
      optionsJson = newField.options_text
        .split("\n")
        .map(o => o.trim())
        .filter(Boolean)
        .map(o => ({ value: o, label_he: o }));
    }

    const { error } = await supabase.from("property_field_definitions").insert({
      workspace_id: workspaceId,
      label_he: newField.label_he.trim(),
      key_name: keyName,
      field_type: newField.field_type,
      category: newField.category,
      is_required: newField.is_required,
      is_comparable: newField.is_comparable,
      is_filterable: newField.is_filterable,
      is_visible: true,
      is_active: true,
      order_index: maxOrder + 1,
      options_json: optionsJson,
    } as any);

    if (error) {
      toast.error("שגיאה בהוספת שדה");
      console.error(error);
    } else {
      toast.success("שדה חדש נוסף!");
      queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
      setAddOpen(false);
      setNewField({ label_he: "", key_name: "", field_type: "short_text", category: "כללי", is_required: false, is_comparable: false, is_filterable: false, options_text: "" });
    }
  };

  const toggleField = async (field: FieldDef, key: keyof FieldDef, value: boolean) => {
    const { error } = await supabase
      .from("property_field_definitions")
      .update({ [key]: value } as any)
      .eq("id", field.id);
    if (!error) queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
  };

  const moveField = async (field: FieldDef, direction: "up" | "down") => {
    if (!fields) return;
    const sorted = [...fields].sort((a, b) => a.order_index - b.order_index);
    const idx = sorted.findIndex(f => f.id === field.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    const other = sorted[swapIdx];
    await Promise.all([
      supabase.from("property_field_definitions").update({ order_index: other.order_index } as any).eq("id", field.id),
      supabase.from("property_field_definitions").update({ order_index: field.order_index } as any).eq("id", other.id),
    ]);
    queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
  };

  const deleteField = async (field: FieldDef) => {
    if (field.is_builtin) return;
    const { error } = await supabase.from("property_field_definitions").delete().eq("id", field.id);
    if (!error) {
      toast.success("השדה נמחק");
      queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
    }
  };

  const grouped = (fields ?? []).reduce<Record<string, FieldDef[]>>((acc, f) => {
    (acc[f.category] ??= []).push(f);
    return acc;
  }, {});

  if (isLoading) return <p className="text-center text-muted-foreground py-8">טוען...</p>;

  return (
    <div className="space-y-4 animate-slide-up pb-8">
      <button onClick={() => navigate("/settings")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowRight className="w-4 h-4" />חזרה להגדרות
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">ניהול שדות נכס</h1>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1"><Plus className="w-4 h-4" />שדה חדש</Button>
          </DialogTrigger>
          <DialogContent dir="rtl" className="max-w-md">
            <DialogHeader><DialogTitle>הוספת שדה חדש</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>שם בעברית</Label>
                <Input value={newField.label_he} onChange={e => setNewField({ ...newField, label_he: e.target.value })} placeholder="למשל: גישה לנכים" />
              </div>
              <div className="space-y-1">
                <Label>מזהה (אנגלית, אופציונלי)</Label>
                <Input value={newField.key_name} onChange={e => setNewField({ ...newField, key_name: e.target.value })} placeholder="ייווצר אוטומטית" dir="ltr" />
              </div>
              <div className="space-y-1">
                <Label>סוג שדה</Label>
                <Select value={newField.field_type} onValueChange={v => setNewField({ ...newField, field_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FIELD_TYPES.map(ft => <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>קטגוריה</Label>
                <Select value={newField.category} onValueChange={v => setNewField({ ...newField, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {(newField.field_type === "single_select" || newField.field_type === "multi_select") && (
                <div className="space-y-1">
                  <Label>אפשרויות (שורה לכל אפשרות)</Label>
                  <Textarea value={newField.options_text} onChange={e => setNewField({ ...newField, options_text: e.target.value })} placeholder={"אפשרות 1\nאפשרות 2\nאפשרות 3"} rows={4} />
                </div>
              )}
              <div className="space-y-3 pt-1 border-t border-border">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">חובה</Label>
                  <YesNoSelector value={newField.is_required} onChange={v => setNewField({ ...newField, is_required: v })} yesLabel="חובה" noLabel="לא חובה" className="w-[150px]" />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm">להשוואה</Label>
                  <YesNoSelector value={newField.is_comparable} onChange={v => setNewField({ ...newField, is_comparable: v })} yesLabel="כן" noLabel="לא" className="w-[110px]" />
                </div>
              </div>
              <Button onClick={handleAddField} className="w-full">הוסף שדה</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Settings2 className="w-4 h-4" />שדות הנכס</CardTitle>
          <CardDescription>הגדירו אילו שדות יופיעו בטפסי הנכס, בפירוט ובהשוואה</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(fields ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">אין שדות מותאמים אישית עדיין. לחצו "שדה חדש" להוספה.</p>
          )}

          {Object.entries(grouped).map(([cat, catFields]) => (
            <div key={cat} className="space-y-2">
              <h3 className="text-sm font-semibold text-primary">{cat}</h3>
              {catFields.sort((a, b) => a.order_index - b.order_index).map(field => (
                <div key={field.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/50 border border-border/50">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {field.is_builtin && <Lock className="w-3 h-3 text-muted-foreground shrink-0" />}
                      <span className="text-sm font-medium truncate">{field.label_he}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{fieldTypeLabel(field.field_type)}</Badge>
                      {field.is_required && <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-destructive border-destructive/30">חובה</Badge>}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5" dir="ltr">{field.key_name}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => toggleField(field, "is_visible", !field.is_visible)} className="p-1.5 rounded hover:bg-muted transition-colors" title={field.is_visible ? "הסתר" : "הצג"}>
                      {field.is_visible ? <Eye className="w-3.5 h-3.5 text-foreground" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                    </button>
                    <button onClick={() => moveField(field, "up")} className="p-1.5 rounded hover:bg-muted transition-colors">
                      <ArrowUp className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button onClick={() => moveField(field, "down")} className="p-1.5 rounded hover:bg-muted transition-colors">
                      <ArrowDown className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    {!field.is_builtin && (
                      <button onClick={() => deleteField(field)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors">
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default FieldSettings;

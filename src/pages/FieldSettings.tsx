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
import { ArrowRight, Plus, Lock, ArrowUp, ArrowDown, Trash2, Settings2, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { workspaceKeys } from "@/lib/queryKeys";
import { CONFIG_CACHE } from "@/lib/queryConfig";
import { invalidateFieldDefinitions } from "@/lib/cacheInvalidation";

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
  show_in_add_form: boolean;
  show_in_detail: boolean;
  show_in_comparison: boolean;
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

const emptyNewField = () => ({
  label_he: "",
  key_name: "",
  field_type: "short_text",
  category: "כללי",
  is_required: false,
  show_in_add_form: true,
  show_in_detail: true,
  show_in_comparison: false,
  options_text: "",
});

const FieldSettings = () => {
  const navigate = useNavigate();
  const { workspaceId } = useWorkspaceContext();
  const queryClient = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editField, setEditField] = useState<FieldDef | null>(null);
  const [editState, setEditState] = useState<ReturnType<typeof emptyNewField>>(emptyNewField());
  const [newField, setNewField] = useState(emptyNewField());

  const { data: fields, isLoading } = useQuery({
    queryKey: workspaceKeys.fieldDefinitions(workspaceId),
    queryFn: async () => {
      const { data } = await supabase
        .from("property_field_definitions")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("order_index", { ascending: true });
      return (data ?? []) as unknown as FieldDef[];
    },
    enabled: !!workspaceId,
    ...CONFIG_CACHE,
  });

  const generateKeyName = (label: string) => {
    return "custom_" + label
      .replace(/[^\u0590-\u05FFa-zA-Z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .substring(0, 30)
      .toLowerCase() || "field_" + Date.now();
  };

  const optionsToText = (opts: any) => {
    if (!Array.isArray(opts)) return "";
    return opts.map((o: any) => o.label_he || o.value).join("\n");
  };

  const textToOptions = (text: string) => {
    return text.split("\n").map(o => o.trim()).filter(Boolean).map(o => ({ value: o, label_he: o }));
  };

  const handleAddField = async () => {
    if (!newField.label_he.trim() || !workspaceId) return;
    const keyName = newField.key_name.trim() || generateKeyName(newField.label_he);
    const maxOrder = Math.max(0, ...(fields ?? []).map(f => f.order_index));
    const hasOptions = newField.field_type === "single_select" || newField.field_type === "multi_select";
    const optionsJson = hasOptions && newField.options_text.trim() ? textToOptions(newField.options_text) : null;

    const { error } = await supabase.from("property_field_definitions").insert({
      workspace_id: workspaceId,
      label_he: newField.label_he.trim(),
      key_name: keyName,
      field_type: newField.field_type,
      category: newField.category,
      is_required: newField.is_required,
      is_visible: true,
      is_active: true,
      is_comparable: newField.show_in_comparison,
      order_index: maxOrder + 1,
      options_json: optionsJson,
      show_in_add_form: newField.show_in_add_form,
      show_in_detail: newField.show_in_detail,
      show_in_comparison: newField.show_in_comparison,
    } as any);

    if (error) {
      toast.error("שגיאה בהוספת שדה");
      console.error(error);
    } else {
      toast.success("שדה חדש נוסף!");
      queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
      setAddOpen(false);
      setNewField(emptyNewField());
    }
  };

  const openEdit = (field: FieldDef) => {
    setEditField(field);
    setEditState({
      label_he: field.label_he,
      key_name: field.key_name,
      field_type: field.field_type,
      category: field.category,
      is_required: field.is_required,
      show_in_add_form: field.show_in_add_form,
      show_in_detail: field.show_in_detail,
      show_in_comparison: field.show_in_comparison,
      options_text: optionsToText(field.options_json),
    });
  };

  const handleSaveEdit = async () => {
    if (!editField) return;
    const hasOptions = editState.field_type === "single_select" || editState.field_type === "multi_select";
    const optionsJson = hasOptions && editState.options_text.trim() ? textToOptions(editState.options_text) : editField.options_json;

    const update: Record<string, any> = {
      label_he: editState.label_he.trim(),
      category: editState.category,
      is_required: editState.is_required,
      show_in_add_form: editState.show_in_add_form,
      show_in_detail: editState.show_in_detail,
      show_in_comparison: editState.show_in_comparison,
      is_comparable: editState.show_in_comparison,
      options_json: optionsJson,
    };
    // Only allow type change for custom fields
    if (!editField.is_builtin) {
      update.field_type = editState.field_type;
    }

    const { error } = await supabase.from("property_field_definitions").update(update as any).eq("id", editField.id);
    if (error) {
      toast.error("שגיאה בשמירת שינויים");
    } else {
      toast.success("השדה עודכן");
      queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
      setEditField(null);
    }
  };

  const toggleVisibility = async (field: FieldDef, key: "show_in_add_form" | "show_in_detail" | "show_in_comparison", value: boolean) => {
    const update: Record<string, any> = { [key]: value };
    if (key === "show_in_comparison") update.is_comparable = value;
    const { error } = await supabase.from("property_field_definitions").update(update as any).eq("id", field.id);
    if (!error) queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
  };

  const moveField = async (field: FieldDef, direction: "up" | "down") => {
    if (!fields) return;
    // Work within the same category
    const categoryFields = fields
      .filter(f => f.category === field.category)
      .sort((a, b) => a.order_index - b.order_index);
    const idx = categoryFields.findIndex(f => f.id === field.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= categoryFields.length) return;
    const other = categoryFields[swapIdx];
    const fieldOrder = field.order_index;
    const otherOrder = other.order_index;
    // If they have the same order_index, offset them
    const newFieldOrder = otherOrder;
    const newOtherOrder = fieldOrder === otherOrder ? fieldOrder + (direction === "up" ? 1 : -1) : fieldOrder;
    await Promise.all([
      supabase.from("property_field_definitions").update({ order_index: newFieldOrder } as any).eq("id", field.id),
      supabase.from("property_field_definitions").update({ order_index: newOtherOrder } as any).eq("id", other.id),
    ]);
    queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
  };

  const deleteField = async (field: FieldDef) => {
    if (field.is_builtin) {
      // Soft-delete: deactivate built-in fields
      const { error } = await supabase.from("property_field_definitions").update({ is_active: false, show_in_add_form: false, show_in_detail: false, show_in_comparison: false } as any).eq("id", field.id);
      if (!error) {
        toast.success("השדה הוסתר (ניתן להפעיל מחדש)");
        queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
      }
    } else {
      const { error } = await supabase.from("property_field_definitions").delete().eq("id", field.id);
      if (!error) {
        toast.success("השדה נמחק");
        queryClient.invalidateQueries({ queryKey: ["field-definitions"] });
      }
    }
  };

  const grouped = (fields ?? []).reduce<Record<string, FieldDef[]>>((acc, f) => {
    (acc[f.category] ??= []).push(f);
    return acc;
  }, {});

  if (isLoading) return <p className="text-center text-muted-foreground py-8">טוען...</p>;

  const VisibilityChip = ({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`text-[10px] px-1.5 py-0.5 rounded-full border transition-colors ${
        active ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-border text-muted-foreground"
      }`}
    >
      {label}
    </button>
  );

  const renderFieldDialog = (
    state: ReturnType<typeof emptyNewField>,
    setState: (s: ReturnType<typeof emptyNewField>) => void,
    onSave: () => void,
    isEdit: boolean,
    isBuiltin?: boolean,
  ) => (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label>שם בעברית</Label>
        <Input value={state.label_he} onChange={e => setState({ ...state, label_he: e.target.value })} placeholder="למשל: גישה לנכים" />
      </div>
      {!isEdit && (
        <div className="space-y-1">
          <Label>מזהה (אנגלית, אופציונלי)</Label>
          <Input value={state.key_name} onChange={e => setState({ ...state, key_name: e.target.value })} placeholder="ייווצר אוטומטית" dir="ltr" />
        </div>
      )}
      <div className="space-y-1">
        <Label>סוג שדה</Label>
        <Select value={state.field_type} onValueChange={v => setState({ ...state, field_type: v })} disabled={isBuiltin}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {FIELD_TYPES.map(ft => <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>קטגוריה</Label>
        <Select value={state.category} onValueChange={v => setState({ ...state, category: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {(state.field_type === "single_select" || state.field_type === "multi_select") && (
        <div className="space-y-1">
          <Label>אפשרויות (שורה לכל אפשרות)</Label>
          <Textarea value={state.options_text} onChange={e => setState({ ...state, options_text: e.target.value })} placeholder={"אפשרות 1\nאפשרות 2\nאפשרות 3"} rows={4} />
        </div>
      )}
      <div className="space-y-3 pt-1 border-t border-border">
        <div className="flex items-center justify-between">
          <Label className="text-sm">חובה</Label>
          <YesNoSelector value={state.is_required} onChange={v => setState({ ...state, is_required: v })} yesLabel="חובה" noLabel="לא חובה" className="w-[150px]" />
        </div>
        <div className="flex items-center justify-between">
          <Label className="text-sm">טופס הוספה</Label>
          <YesNoSelector value={state.show_in_add_form} onChange={v => setState({ ...state, show_in_add_form: v })} yesLabel="כן" noLabel="לא" className="w-[110px]" />
        </div>
        <div className="flex items-center justify-between">
          <Label className="text-sm">פירוט נכס</Label>
          <YesNoSelector value={state.show_in_detail} onChange={v => setState({ ...state, show_in_detail: v })} yesLabel="כן" noLabel="לא" className="w-[110px]" />
        </div>
        <div className="flex items-center justify-between">
          <Label className="text-sm">השוואה</Label>
          <YesNoSelector value={state.show_in_comparison} onChange={v => setState({ ...state, show_in_comparison: v })} yesLabel="כן" noLabel="לא" className="w-[110px]" />
        </div>
      </div>
      <Button onClick={onSave} className="w-full">{isEdit ? "שמור שינויים" : "הוסף שדה"}</Button>
    </div>
  );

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
            {renderFieldDialog(newField, setNewField, handleAddField, false)}
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editField} onOpenChange={open => { if (!open) setEditField(null); }}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>עריכת שדה — {editField?.label_he}</DialogTitle></DialogHeader>
          {renderFieldDialog(editState, setEditState, handleSaveEdit, true, editField?.is_builtin)}
        </DialogContent>
      </Dialog>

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
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {field.is_builtin && <Lock className="w-3 h-3 text-muted-foreground shrink-0" />}
                      <span className="text-sm font-medium truncate">{field.label_he}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{fieldTypeLabel(field.field_type)}</Badge>
                      {field.is_required && <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-destructive border-destructive/30">חובה</Badge>}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <VisibilityChip active={field.show_in_add_form} label="טופס" onClick={() => toggleVisibility(field, "show_in_add_form", !field.show_in_add_form)} />
                      <VisibilityChip active={field.show_in_detail} label="פירוט" onClick={() => toggleVisibility(field, "show_in_detail", !field.show_in_detail)} />
                      <VisibilityChip active={field.show_in_comparison} label="השוואה" onClick={() => toggleVisibility(field, "show_in_comparison", !field.show_in_comparison)} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => openEdit(field)} className="p-1.5 rounded hover:bg-muted transition-colors" title="עריכה">
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button onClick={() => moveField(field, "up")} className="p-1.5 rounded hover:bg-muted transition-colors">
                      <ArrowUp className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button onClick={() => moveField(field, "down")} className="p-1.5 rounded hover:bg-muted transition-colors">
                      <ArrowDown className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    <button onClick={() => deleteField(field)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors" title={field.is_builtin ? "הסתר שדה" : "מחק שדה"}>
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </button>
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

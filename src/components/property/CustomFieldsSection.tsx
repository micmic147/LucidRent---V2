import { useEffect, useState } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import YesNoSelector from "@/components/ui/yes-no-selector";

type FieldDef = {
  id: string;
  label_he: string;
  key_name: string;
  field_type: string;
  category: string;
  is_required: boolean;
  is_visible: boolean;
  is_active: boolean;
  options_json: any;
  order_index: number;
};

type FieldValue = {
  id?: string;
  field_definition_id: string;
  value_text?: string | null;
  value_number?: number | null;
  value_boolean?: boolean | null;
  value_date?: string | null;
  value_json?: any;
};

interface Props {
  propertyId: string;
  onValuesChange?: (values: Record<string, FieldValue>) => void;
}

const CustomFieldsSection = ({ propertyId, onValuesChange }: Props) => {
  const { workspaceId } = useWorkspaceContext();
  const [localValues, setLocalValues] = useState<Record<string, FieldValue>>({});

  const { data: fields } = useQuery({
    queryKey: ["workspace", workspaceId, "field-definitions"],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_field_definitions")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .eq("is_active", true)
        .eq("is_visible", true)
        .order("order_index");
      return (data ?? []) as FieldDef[];
    },
    enabled: !!workspaceId,
  });

  const { data: savedValues } = useQuery({
    queryKey: ["field-values", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_field_values")
        .select("*")
        .eq("property_id", propertyId);
      return (data ?? []) as any[];
    },
    enabled: !!propertyId,
  });

  useEffect(() => {
    if (savedValues && fields) {
      const map: Record<string, FieldValue> = {};
      savedValues.forEach((sv: any) => {
        map[sv.field_definition_id] = {
          id: sv.id,
          field_definition_id: sv.field_definition_id,
          value_text: sv.value_text,
          value_number: sv.value_number,
          value_boolean: sv.value_boolean,
          value_date: sv.value_date,
          value_json: sv.value_json,
        };
      });
      setLocalValues(map);
    }
  }, [savedValues, fields]);

  const updateValue = (fieldId: string, updates: Partial<FieldValue>) => {
    setLocalValues(prev => {
      const next = {
        ...prev,
        [fieldId]: {
          ...prev[fieldId],
          field_definition_id: fieldId,
          ...updates,
        },
      };
      onValuesChange?.(next);
      return next;
    });
  };

  // Save custom field values
  const saveValues = async () => {
    for (const [fieldId, val] of Object.entries(localValues)) {
      const payload = {
        property_id: propertyId,
        field_definition_id: fieldId,
        value_text: val.value_text ?? null,
        value_number: val.value_number ?? null,
        value_boolean: val.value_boolean ?? null,
        value_date: val.value_date ?? null,
        value_json: val.value_json ?? null,
      };

      if (val.id) {
        await supabase.from("property_field_values").update(payload as any).eq("id", val.id);
      } else {
        await supabase.from("property_field_values").upsert(payload as any, { onConflict: "property_id,field_definition_id" });
      }
    }
  };

  // Expose save function via imperative handle pattern
  useEffect(() => {
    (window as any).__saveCustomFields = saveValues;
    return () => { delete (window as any).__saveCustomFields; };
  });

  if (!fields?.length) return null;

  const grouped = fields.reduce<Record<string, FieldDef[]>>((acc, f) => {
    (acc[f.category] ??= []).push(f);
    return acc;
  }, {});

  const renderField = (field: FieldDef) => {
    const val = localValues[field.id];
    const options = Array.isArray(field.options_json) ? field.options_json : [];

    switch (field.field_type) {
      case "boolean":
        return (
          <div className="flex items-center justify-between py-2">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <YesNoSelector
              value={val?.value_boolean ?? null}
              onChange={v => updateValue(field.id, { value_boolean: v })}
              className="w-[130px]"
            />
          </div>
        );

      case "number":
        return (
          <div className="space-y-1">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Input
              type="number"
              value={val?.value_number ?? ""}
              onChange={e => updateValue(field.id, { value_number: e.target.value ? Number(e.target.value) : null })}
              dir="ltr"
            />
          </div>
        );

      case "short_text":
        return (
          <div className="space-y-1">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Input
              value={val?.value_text ?? ""}
              onChange={e => updateValue(field.id, { value_text: e.target.value || null })}
            />
          </div>
        );

      case "long_text":
        return (
          <div className="space-y-1">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Textarea
              value={val?.value_text ?? ""}
              onChange={e => updateValue(field.id, { value_text: e.target.value || null })}
              rows={3}
            />
          </div>
        );

      case "date":
        return (
          <div className="space-y-1">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Input
              type="date"
              value={val?.value_date ?? ""}
              onChange={e => updateValue(field.id, { value_date: e.target.value || null })}
              dir="ltr"
            />
          </div>
        );

      case "single_select":
        return (
          <div className="space-y-1">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <Select value={val?.value_text ?? ""} onValueChange={v => updateValue(field.id, { value_text: v || null })}>
              <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>
                {options.map((opt: any) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label_he}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case "multi_select": {
        const selected: string[] = Array.isArray(val?.value_json) ? val.value_json : [];
        const toggle = (optVal: string) => {
          const next = selected.includes(optVal)
            ? selected.filter(s => s !== optVal)
            : [...selected, optVal];
          updateValue(field.id, { value_json: next });
        };
        return (
          <div className="space-y-1.5">
            <Label>{field.label_he}{field.is_required && <span className="text-destructive mr-1">*</span>}</Label>
            <div className="flex flex-wrap gap-1.5">
              {options.map((opt: any) => {
                const active = selected.includes(opt.value);
                return (
                  <Badge
                    key={opt.value}
                    variant={active ? "default" : "outline"}
                    className={`cursor-pointer transition-colors text-xs px-2.5 py-1 ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    onClick={() => toggle(opt.value)}
                  >
                    {opt.label_he}
                  </Badge>
                );
              })}
            </div>
          </div>
        );
      }

      default:
        return (
          <div className="space-y-1">
            <Label>{field.label_he}</Label>
            <Input
              value={val?.value_text ?? ""}
              onChange={e => updateValue(field.id, { value_text: e.target.value || null })}
            />
          </div>
        );
    }
  };

  return (
    <>
      {Object.entries(grouped).map(([cat, catFields]) => (
        <Card key={cat}>
          <CardHeader>
            <CardTitle className="text-base">שדות מותאמים — {cat}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {catFields.map(field => (
              <div key={field.id}>{renderField(field)}</div>
            ))}
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default CustomFieldsSection;

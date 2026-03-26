import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";

interface Props {
  propertyId: string;
}

const CustomFieldsDisplay = ({ propertyId }: Props) => {
  const { workspaceId } = useWorkspaceContext();

  const { data: fields } = useQuery({
    queryKey: ["workspace", workspaceId, "field-definitions"],
    queryFn: async () => {
      const { data } = await (supabase
        .from("property_field_definitions")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .eq("is_active", true) as any)
        .eq("show_in_detail", true)
        .order("order_index");
      return data ?? [];
    },
    enabled: !!workspaceId,
  });

  const { data: values } = useQuery({
    queryKey: ["workspace", workspaceId, "field-values", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_field_values")
        .select("*")
        .eq("property_id", propertyId);
      return data ?? [];
    },
    enabled: !!propertyId,
  });

  if (!fields?.length || !values?.length) return null;

  const valMap = new Map(values.map((v: any) => [v.field_definition_id, v]));
  const filledFields = fields.filter((f: any) => valMap.has(f.id));

  if (!filledFields.length) return null;

  const formatValue = (field: any, val: any) => {
    if (!val) return "—";
    switch (field.field_type) {
      case "boolean":
        return val.value_boolean === true ? "כן" : val.value_boolean === false ? "לא" : "—";
      case "number":
        return val.value_number != null ? String(val.value_number) : "—";
      case "date":
        return val.value_date ? new Date(val.value_date).toLocaleDateString("he-IL") : "—";
      case "multi_select":
        return Array.isArray(val.value_json) ? val.value_json.join(", ") : "—";
      default:
        return val.value_text || "—";
    }
  };

  return (
    <div className="space-y-2 mt-4">
      <h3 className="text-sm font-semibold text-primary">שדות מותאמים</h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {filledFields.map((field: any) => {
          const val = valMap.get(field.id);
          return (
            <div key={field.id} className="flex justify-between py-1 border-b border-border/30">
              <span className="text-muted-foreground">{field.label_he}</span>
              <span className="font-medium">{formatValue(field, val)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CustomFieldsDisplay;

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { HelpCircle } from "lucide-react";

interface Props {
  propertyId: string;
  workspaceId: string;
}

const stageLabels: Record<string, string> = {
  phone: "שיחת טלפון",
  visit: "ביקור בדירה",
  pre_sign: "לפני חתימה",
};

const PropertyQuestionsTab = ({ propertyId, workspaceId }: Props) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: questions, isLoading } = useQuery({
    queryKey: ["property-questions", propertyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("property_questions")
        .select("*")
        .eq("property_id", propertyId)
        .order("stage")
        .order("created_at");
      return data ?? [];
    },
  });

  const toggleAnswered = async (questionId: string, currentVal: boolean) => {
    await supabase.from("property_questions").update({
      answered: !currentVal,
      answered_by_user_id: !currentVal ? user?.id : null,
    }).eq("id", questionId);
    queryClient.invalidateQueries({ queryKey: ["property-questions", propertyId] });
  };

  const grouped = (questions ?? []).reduce((acc, q) => {
    const stage = q.stage;
    if (!acc[stage]) acc[stage] = [];
    acc[stage].push(q);
    return acc;
  }, {} as Record<string, typeof questions>);

  const unanswered = (questions ?? []).filter(q => !q.answered).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">שאלות לבירור</h3>
        {unanswered > 0 && (
          <Badge variant="outline" className="text-warning border-warning/30">{unanswered} פתוחות</Badge>
        )}
      </div>

      {isLoading && <p className="text-center text-muted-foreground py-4">טוען...</p>}

      {Object.entries(grouped).map(([stage, qs]) => (
        <Card key={stage}>
          <CardContent className="p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-3">{stageLabels[stage] ?? stage}</h4>
            <div className="space-y-3">
              {qs!.map((q: any) => (
                <div key={q.id} className="flex items-start gap-3">
                  <Checkbox
                    checked={q.answered}
                    onCheckedChange={() => toggleAnswered(q.id, q.answered)}
                    className="mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${q.answered ? "line-through text-muted-foreground" : "text-foreground"}`}>
                      {q.question_text_he}
                    </p>
                    {q.answer_text && (
                      <p className="text-xs text-muted-foreground mt-1">תשובה: {q.answer_text}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {!isLoading && (questions?.length ?? 0) === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <HelpCircle className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">אין שאלות לנכס זה</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PropertyQuestionsTab;

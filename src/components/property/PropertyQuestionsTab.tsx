import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { HelpCircle, MessageCircle } from "lucide-react";
import { useState } from "react";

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
  const [answerInputs, setAnswerInputs] = useState<Record<string, string>>({});
  const [followUpInputs, setFollowUpInputs] = useState<Record<string, string>>({});

  const { data: questions, isLoading } = useQuery({
    queryKey: ["workspace", workspaceId, "questions", propertyId],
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

  const toggleAnswered = async (q: any) => {
    const newAnswered = !q.answered;
    const answerText = newAnswered ? (answerInputs[q.id] || q.answer_text || null) : q.answer_text;
    await supabase.from("property_questions").update({
      answered: newAnswered,
      answered_by_user_id: newAnswered ? user?.id : null,
      answer_text: answerText,
    }).eq("id", q.id);
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "questions", propertyId] });
  };

  const saveAnswer = async (qId: string) => {
    const text = answerInputs[qId];
    if (!text) return;
    await supabase.from("property_questions").update({
      answer_text: text,
      answered: true,
      answered_by_user_id: user?.id,
    }).eq("id", qId);
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "questions", propertyId] });
  };

  const toggleFollowUp = async (q: any) => {
    const note = followUpInputs[q.id] || q.follow_up_note;
    await supabase.from("property_questions").update({
      needs_follow_up: !q.needs_follow_up,
      follow_up_note: !q.needs_follow_up ? note : q.follow_up_note,
    }).eq("id", q.id);
    queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "questions", propertyId] });
  };

  const grouped = (questions ?? []).reduce((acc, q) => {
    const stage = q.stage;
    if (!acc[stage]) acc[stage] = [];
    acc[stage].push(q);
    return acc;
  }, {} as Record<string, typeof questions>);

  const unanswered = (questions ?? []).filter(q => !q.answered).length;
  const total = questions?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">שאלות לבירור</h3>
        <div className="flex items-center gap-2">
          {total > 0 && (
            <Badge variant="outline" className="text-xs">
              {total - unanswered}/{total} נענו
            </Badge>
          )}
          {unanswered > 0 && (
            <Badge variant="outline" className="text-warning border-warning/30">{unanswered} פתוחות</Badge>
          )}
        </div>
      </div>

      {isLoading && <p className="text-center text-muted-foreground py-4">טוען...</p>}

      {Object.entries(grouped).map(([stage, qs]) => {
        const stageAnswered = qs!.filter((q: any) => q.answered).length;
        const stageTotal = qs!.length;
        return (
          <Card key={stage}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-muted-foreground">{stageLabels[stage] ?? stage}</h4>
                <Badge variant="outline" className="text-xs">{stageAnswered}/{stageTotal}</Badge>
              </div>
              <div className="space-y-4">
                {qs!.map((q: any) => (
                  <div key={q.id} className="space-y-2">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={q.answered}
                        onCheckedChange={() => toggleAnswered(q)}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${q.answered ? "line-through text-muted-foreground" : "text-foreground"}`}>
                          {q.question_text_he}
                        </p>
                        {q.answer_text && q.answered && (
                          <p className="text-xs text-muted-foreground mt-1">תשובה: {q.answer_text}</p>
                        )}
                        {q.needs_follow_up && (
                          <div className="mt-1 space-y-1">
                            <Badge variant="outline" className="text-warning border-warning/30 text-xs">דורש מעקב</Badge>
                            {q.follow_up_note && (
                              <p className="text-xs text-muted-foreground">{q.follow_up_note}</p>
                            )}
                          </div>
                        )}
                      </div>
                      <button onClick={() => toggleFollowUp(q)} className="p-1.5 hover:bg-muted rounded" title="סמן מעקב">
                        <MessageCircle className={`w-4 h-4 ${q.needs_follow_up ? "text-warning" : "text-muted-foreground/40"}`} />
                      </button>
                    </div>

                    {!q.answered && (
                      <div className="flex gap-2 mr-8">
                        <Input
                          placeholder="הקלד תשובה..."
                          value={answerInputs[q.id] ?? ""}
                          onChange={e => setAnswerInputs(prev => ({ ...prev, [q.id]: e.target.value }))}
                          className="text-sm h-9"
                        />
                        <Button size="sm" variant="outline" className="h-9 text-xs shrink-0" onClick={() => saveAnswer(q.id)}>
                          שמור
                        </Button>
                      </div>
                    )}

                    {q.needs_follow_up && !q.follow_up_note && (
                      <div className="flex gap-2 mr-8">
                        <Input
                          placeholder="הערת מעקב..."
                          value={followUpInputs[q.id] ?? ""}
                          onChange={e => setFollowUpInputs(prev => ({ ...prev, [q.id]: e.target.value }))}
                          className="text-sm h-9"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9 text-xs shrink-0"
                          onClick={async () => {
                            const note = followUpInputs[q.id];
                            if (!note) return;
                            await supabase.from("property_questions").update({ follow_up_note: note }).eq("id", q.id);
                            queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId, "questions", propertyId] });
                          }}
                        >
                          שמור
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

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

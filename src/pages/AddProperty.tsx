import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const AddProperty = () => {
  const { user } = useAuth();
  const { workspaceId } = useWorkspace();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [askingRent, setAskingRent] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !user) return;
    setLoading(true);

    const { error } = await supabase.from("properties").insert({
      workspace_id: workspaceId,
      title,
      address: address || null,
      asking_rent: askingRent ? Number(askingRent) : null,
      total_monthly_cost: totalCost ? Number(totalCost) : null,
      notes: notes || null,
      created_by: user.id,
    });

    if (error) {
      toast.error("שגיאה בהוספת הנכס");
    } else {
      toast.success("הנכס נוסף בהצלחה!");
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["properties-count"] });
      navigate("/properties");
    }
    setLoading(false);
  };

  return (
    <div className="animate-slide-up">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        חזרה
      </button>

      <Card>
        <CardHeader>
          <CardTitle>הוספת נכס חדש</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">שם הנכס *</Label>
              <Input
                id="title"
                placeholder='לדוגמה: "דירת 3 חדרים ברחוב הרצל"'
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">כתובת</Label>
              <Input
                id="address"
                placeholder="רחוב, עיר"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="rent">שכירות (₪)</Label>
                <Input
                  id="rent"
                  type="number"
                  placeholder="4,500"
                  value={askingRent}
                  onChange={(e) => setAskingRent(e.target.value)}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="total">עלות חודשית כוללת (₪)</Label>
                <Input
                  id="total"
                  type="number"
                  placeholder="5,200"
                  value={totalCost}
                  onChange={(e) => setTotalCost(e.target.value)}
                  dir="ltr"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">הערות</Label>
              <Textarea
                id="notes"
                placeholder="הערות חופשיות על הנכס..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "שומר..." : "הוסף נכס"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProperty;

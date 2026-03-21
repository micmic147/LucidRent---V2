import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const VisitForm = () => {
  const { id: propertyId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { workspaceId } = useWorkspace();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [visitDate, setVisitDate] = useState(new Date().toISOString().split("T")[0]);
  const [visitType, setVisitType] = useState("first");
  const [overallImpression, setOverallImpression] = useState("");
  const [visitNotes, setVisitNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // Checklist
  const [checkedWaterPressure, setCheckedWaterPressure] = useState(false);
  const [waterPressureResult, setWaterPressureResult] = useState("");
  const [checkedToiletFlush, setCheckedToiletFlush] = useState(false);
  const [checkedHotWater, setCheckedHotWater] = useState(false);
  const [secondsUntilHotWater, setSecondsUntilHotWater] = useState("");
  const [checkedAcUnits, setCheckedAcUnits] = useState(false);
  const [acResult, setAcResult] = useState("");
  const [checkedWindows, setCheckedWindows] = useState(false);
  const [windowsResult, setWindowsResult] = useState("");
  const [checkedCellReception, setCheckedCellReception] = useState(false);
  const [cellReceptionResult, setCellReceptionResult] = useState("");
  const [checkedNoiseStanding, setCheckedNoiseStanding] = useState(false);
  const [noiseResult, setNoiseResult] = useState("");
  const [checkedMoisture, setCheckedMoisture] = useState(false);
  const [moistureFound, setMoistureFound] = useState(false);
  const [moistureNotes, setMoistureNotes] = useState("");
  const [checkedMamad, setCheckedMamad] = useState(false);
  const [mamadResult, setMamadResult] = useState("");
  const [checkedSmokeDetector, setCheckedSmokeDetector] = useState(false);
  const [photosTaken, setPhotosTaken] = useState(false);
  const [draftContractRequested, setDraftContractRequested] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !user || !propertyId) return;
    setLoading(true);

    const { error } = await supabase.from("visits").insert({
      workspace_id: workspaceId,
      property_id: propertyId,
      visited_by_user_id: user.id,
      visit_date: visitDate,
      visit_type: visitType,
      overall_impression: overallImpression ? Number(overallImpression) : null,
      visit_notes: visitNotes || null,
      checked_water_pressure: checkedWaterPressure,
      water_pressure_result: waterPressureResult || null,
      checked_toilet_flush: checkedToiletFlush,
      checked_hot_water: checkedHotWater,
      seconds_until_hot_water: secondsUntilHotWater ? Number(secondsUntilHotWater) : null,
      checked_ac_units: checkedAcUnits,
      ac_result: acResult || null,
      checked_windows: checkedWindows,
      windows_result: windowsResult || null,
      checked_cell_reception: checkedCellReception,
      cell_reception_result: cellReceptionResult || null,
      checked_noise_standing: checkedNoiseStanding,
      noise_result: noiseResult || null,
      checked_moisture: checkedMoisture,
      moisture_found: moistureFound,
      moisture_notes: moistureNotes || null,
      checked_mamad: checkedMamad,
      mamad_result: mamadResult || null,
      checked_smoke_detector: checkedSmokeDetector,
      photos_taken: photosTaken,
      draft_contract_requested: draftContractRequested,
    });

    if (error) {
      toast.error("שגיאה בשמירת הביקור");
      console.error(error);
    } else {
      toast.success("הביקור נשמר!");
      queryClient.invalidateQueries({ queryKey: ["visits", propertyId] });
      queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
      navigate(`/properties/${propertyId}`);
    }
    setLoading(false);
  };

  const CheckItem = ({ label, checked, onCheck, children }: { label: string; checked: boolean; onCheck: (v: boolean) => void; children?: React.ReactNode }) => (
    <div className="space-y-2 py-3 border-b border-border last:border-0">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <Switch checked={checked} onCheckedChange={onCheck} />
      </div>
      {checked && children && <div className="pr-1">{children}</div>}
    </div>
  );

  return (
    <div className="animate-slide-up">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowRight className="w-4 h-4" />
        חזרה
      </button>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>טופס ביקור</CardTitle>
            <CardDescription>מלאו את הפרטים במהלך הביקור בדירה</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>תאריך</Label>
                <Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} dir="ltr" />
              </div>
              <div className="space-y-2">
                <Label>סוג ביקור</Label>
                <Select value={visitType} onValueChange={setVisitType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="first">ביקור ראשון</SelectItem>
                    <SelectItem value="second">ביקור שני</SelectItem>
                    <SelectItem value="with_partner">עם בן/בת זוג</SelectItem>
                    <SelectItem value="final">ביקור אחרון</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>רושם כללי (1-5)</Label>
              <Select value={overallImpression} onValueChange={setOverallImpression}>
                <SelectTrigger><SelectValue placeholder="בחרו" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">😞 1 - גרוע</SelectItem>
                  <SelectItem value="2">😐 2 - בינוני</SelectItem>
                  <SelectItem value="3">🙂 3 - סביר</SelectItem>
                  <SelectItem value="4">😊 4 - טוב</SelectItem>
                  <SelectItem value="5">🤩 5 - מעולה</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">צ׳קליסט בדיקות</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckItem label="לחץ מים" checked={checkedWaterPressure} onCheck={setCheckedWaterPressure}>
              <Input placeholder="תוצאה..." value={waterPressureResult} onChange={(e) => setWaterPressureResult(e.target.value)} />
            </CheckItem>
            <CheckItem label="הורדת מים בשירותים" checked={checkedToiletFlush} onCheck={setCheckedToiletFlush} />
            <CheckItem label="מים חמים" checked={checkedHotWater} onCheck={setCheckedHotWater}>
              <Input type="number" placeholder="שניות עד מים חמים" value={secondsUntilHotWater} onChange={(e) => setSecondsUntilHotWater(e.target.value)} dir="ltr" />
            </CheckItem>
            <CheckItem label="מזגנים" checked={checkedAcUnits} onCheck={setCheckedAcUnits}>
              <Input placeholder="מצב / כמות..." value={acResult} onChange={(e) => setAcResult(e.target.value)} />
            </CheckItem>
            <CheckItem label="חלונות ובידוד" checked={checkedWindows} onCheck={setCheckedWindows}>
              <Input placeholder="מצב חלונות..." value={windowsResult} onChange={(e) => setWindowsResult(e.target.value)} />
            </CheckItem>
            <CheckItem label="קליטה סלולרית" checked={checkedCellReception} onCheck={setCheckedCellReception}>
              <Input placeholder="איכות קליטה..." value={cellReceptionResult} onChange={(e) => setCellReceptionResult(e.target.value)} />
            </CheckItem>
            <CheckItem label="רעש (עמידה בשקט)" checked={checkedNoiseStanding} onCheck={setCheckedNoiseStanding}>
              <Input placeholder="רמת רעש..." value={noiseResult} onChange={(e) => setNoiseResult(e.target.value)} />
            </CheckItem>
            <CheckItem label="בדיקת רטיבות" checked={checkedMoisture} onCheck={setCheckedMoisture}>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Label className="text-sm text-destructive">נמצאה רטיבות?</Label>
                  <Switch checked={moistureFound} onCheckedChange={setMoistureFound} />
                </div>
                {moistureFound && <Input placeholder="פירוט..." value={moistureNotes} onChange={(e) => setMoistureNotes(e.target.value)} />}
              </div>
            </CheckItem>
            <CheckItem label='בדיקת ממ"ד' checked={checkedMamad} onCheck={setCheckedMamad}>
              <Input placeholder="מצב הממ״ד..." value={mamadResult} onChange={(e) => setMamadResult(e.target.value)} />
            </CheckItem>
            <CheckItem label="גלאי עשן" checked={checkedSmokeDetector} onCheck={setCheckedSmokeDetector} />

            <div className="flex items-center justify-between py-3 border-b border-border">
              <Label className="text-sm">צילמתי תמונות</Label>
              <Switch checked={photosTaken} onCheckedChange={setPhotosTaken} />
            </div>
            <div className="flex items-center justify-between py-3">
              <Label className="text-sm">ביקשתי טיוטת חוזה</Label>
              <Switch checked={draftContractRequested} onCheckedChange={setDraftContractRequested} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <Label className="text-sm">הערות חופשיות</Label>
            <Textarea className="mt-2" rows={4} placeholder="רשמים, תחושות, דברים לבדוק..." value={visitNotes} onChange={(e) => setVisitNotes(e.target.value)} />
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "שומר..." : "שמור ביקור"}
        </Button>
      </form>
    </div>
  );
};

export default VisitForm;

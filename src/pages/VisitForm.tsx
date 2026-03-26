import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { logPropertyEvent } from "@/lib/activityLog";
import { invalidateVisits, invalidateProperty } from "@/lib/cacheInvalidation";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import YesNoSelector from "@/components/ui/yes-no-selector";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const VisitForm = () => {
  const { id: propertyId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { workspaceId } = useWorkspaceContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [visitDate, setVisitDate] = useState(new Date().toISOString().split("T")[0]);
  const [visitTime, setVisitTime] = useState("");
  const [visitType, setVisitType] = useState("first");
  const [overallImpression, setOverallImpression] = useState("");
  const [visitNotes, setVisitNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // Checklist states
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
      visit_time: visitTime || null,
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

      // Log timeline event
      if (workspaceId && propertyId) {
        logPropertyEvent(workspaceId, propertyId, "visit_added", "נוסף ביקור חדש", visitType === "first" ? "ביקור ראשון" : visitType === "second" ? "ביקור שני" : "ביקור", user?.id);
      }

      // Suggest status update
      toast("רוצה לעדכן את הסטטוס ל'בבדיקה'?", {
        action: {
          label: "עדכן",
          onClick: async () => {
            await supabase.from("properties").update({ status: "בבדיקה" }).eq("id", propertyId);
            queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
            toast.success("הסטטוס עודכן!");
          },
        },
        duration: 8000,
      });

      navigate(`/properties/${propertyId}`);
    }
    setLoading(false);
  };

  const CheckItem = ({ label, checked, onCheck, children }: { label: string; checked: boolean; onCheck: (v: boolean) => void; children?: React.ReactNode }) => (
    <div className="space-y-2 py-3 border-b border-border last:border-0">
      <div className="flex items-center justify-between min-h-[44px]">
        <Label className="text-sm font-medium">{label}</Label>
        <YesNoSelector value={checked} onChange={onCheck} yesLabel="בדקתי" noLabel="לא" className="w-[120px]" />
      </div>
      {checked && children && <div className="pr-1">{children}</div>}
    </div>
  );

  return (
    <div className="animate-slide-up pb-24">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowRight className="w-4 h-4" />
        חזרה
      </button>

      <Card className="mb-4">
        <CardHeader className="pb-2">
          <CardTitle>טופס ביקור</CardTitle>
          <CardDescription>מלאו את הפרטים במהלך הביקור בדירה</CardDescription>
        </CardHeader>
      </Card>

      <form onSubmit={handleSubmit}>
        <Accordion type="multiple" defaultValue={["visit-details"]} className="space-y-3">
          {/* 1. Visit Details */}
          <AccordionItem value="visit-details" className="border rounded-lg bg-card">
            <AccordionTrigger className="px-4 py-3 text-sm font-semibold hover:no-underline">
              פרטי ביקור
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm">תאריך</Label>
                  <Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} dir="ltr" className="h-12" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">שעה</Label>
                  <Input type="time" value={visitTime} onChange={(e) => setVisitTime(e.target.value)} dir="ltr" className="h-12" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">סוג ביקור</Label>
                <Select value={visitType} onValueChange={setVisitType}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="first">ביקור ראשון</SelectItem>
                    <SelectItem value="second">ביקור שני</SelectItem>
                    <SelectItem value="with_partner">עם בן/בת זוג</SelectItem>
                    <SelectItem value="final">ביקור אחרון</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">רושם כללי (1-5)</Label>
                <Select value={overallImpression} onValueChange={setOverallImpression}>
                  <SelectTrigger className="h-12"><SelectValue placeholder="בחרו" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">😞 1 - גרוע</SelectItem>
                    <SelectItem value="2">😐 2 - בינוני</SelectItem>
                    <SelectItem value="3">🙂 3 - סביר</SelectItem>
                    <SelectItem value="4">😊 4 - טוב</SelectItem>
                    <SelectItem value="5">🤩 5 - מעולה</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">הערות כלליות</Label>
                <Textarea rows={3} placeholder="רשמים ראשוניים..." value={visitNotes} onChange={(e) => setVisitNotes(e.target.value)} />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 2. Water */}
          <AccordionItem value="water" className="border rounded-lg bg-card">
            <AccordionTrigger className="px-4 py-3 text-sm font-semibold hover:no-underline">
              בדיקות מים ואינסטלציה
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <CheckItem label="לחץ מים" checked={checkedWaterPressure} onCheck={setCheckedWaterPressure}>
                <Input placeholder="תוצאה..." value={waterPressureResult} onChange={(e) => setWaterPressureResult(e.target.value)} className="h-11" />
              </CheckItem>
              <CheckItem label="הורדת מים בשירותים" checked={checkedToiletFlush} onCheck={setCheckedToiletFlush} />
              <CheckItem label="מים חמים" checked={checkedHotWater} onCheck={setCheckedHotWater}>
                <Input type="number" placeholder="שניות עד מים חמים" value={secondsUntilHotWater} onChange={(e) => setSecondsUntilHotWater(e.target.value)} dir="ltr" className="h-11" />
              </CheckItem>
            </AccordionContent>
          </AccordionItem>

          {/* 3. Windows */}
          <AccordionItem value="windows" className="border rounded-lg bg-card">
            <AccordionTrigger className="px-4 py-3 text-sm font-semibold hover:no-underline">
              חלונות, בידוד ואוורור
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <CheckItem label="חלונות ובידוד" checked={checkedWindows} onCheck={setCheckedWindows}>
                <Input placeholder="מצב חלונות..." value={windowsResult} onChange={(e) => setWindowsResult(e.target.value)} className="h-11" />
              </CheckItem>
            </AccordionContent>
          </AccordionItem>

          {/* 4. Electricity */}
          <AccordionItem value="electricity" className="border rounded-lg bg-card">
            <AccordionTrigger className="px-4 py-3 text-sm font-semibold hover:no-underline">
              חשמל, מיזוג וקליטה
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <CheckItem label="מזגנים" checked={checkedAcUnits} onCheck={setCheckedAcUnits}>
                <Input placeholder="מצב / כמות..." value={acResult} onChange={(e) => setAcResult(e.target.value)} className="h-11" />
              </CheckItem>
              <CheckItem label="קליטה סלולרית" checked={checkedCellReception} onCheck={setCheckedCellReception}>
                <Input placeholder="איכות קליטה..." value={cellReceptionResult} onChange={(e) => setCellReceptionResult(e.target.value)} className="h-11" />
              </CheckItem>
            </AccordionContent>
          </AccordionItem>

          {/* 5. Risks */}
          <AccordionItem value="risks" className="border rounded-lg bg-card">
            <AccordionTrigger className="px-4 py-3 text-sm font-semibold hover:no-underline">
              רעש, רטיבות וסיכונים
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <CheckItem label="רעש (עמידה בשקט)" checked={checkedNoiseStanding} onCheck={setCheckedNoiseStanding}>
                <Input placeholder="רמת רעש..." value={noiseResult} onChange={(e) => setNoiseResult(e.target.value)} className="h-11" />
              </CheckItem>
              <CheckItem label="בדיקת רטיבות" checked={checkedMoisture} onCheck={setCheckedMoisture}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between min-h-[44px]">
                    <Label className="text-sm text-destructive font-medium">נמצאה רטיבות?</Label>
                    <YesNoSelector value={moistureFound} onChange={setMoistureFound} yesLabel="כן" noLabel="לא" className="w-[120px]" />
                  </div>
                  {moistureFound && (
                    <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3 space-y-2">
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        רטיבות נמצאה — דגל אדום ייווצר אוטומטית
                      </p>
                      <Input placeholder="פירוט מיקום ומצב הרטיבות..." value={moistureNotes} onChange={(e) => setMoistureNotes(e.target.value)} className="h-11" />
                    </div>
                  )}
                </div>
              </CheckItem>
              <CheckItem label='בדיקת ממ"ד' checked={checkedMamad} onCheck={setCheckedMamad}>
                <Input placeholder="מצב הממ״ד..." value={mamadResult} onChange={(e) => setMamadResult(e.target.value)} className="h-11" />
              </CheckItem>
              <CheckItem label="גלאי עשן" checked={checkedSmokeDetector} onCheck={setCheckedSmokeDetector} />
            </AccordionContent>
          </AccordionItem>

          {/* 6. Next steps */}
          <AccordionItem value="next-steps" className="border rounded-lg bg-card">
            <AccordionTrigger className="px-4 py-3 text-sm font-semibold hover:no-underline">
              המשך תהליך
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 space-y-3">
              <div className="flex items-center justify-between min-h-[44px] py-2">
                <Label className="text-sm">צילמתי תמונות</Label>
                <YesNoSelector value={photosTaken} onChange={setPhotosTaken} yesLabel="כן" noLabel="לא" className="w-[120px]" />
              </div>
              <div className="flex items-center justify-between min-h-[44px] py-2">
                <Label className="text-sm">ביקשתי טיוטת חוזה</Label>
                <YesNoSelector value={draftContractRequested} onChange={setDraftContractRequested} yesLabel="כן" noLabel="לא" className="w-[120px]" />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Sticky save button */}
        <div className="fixed bottom-16 left-0 right-0 p-4 bg-background/95 backdrop-blur border-t border-border z-30 lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:mt-4">
          <Button type="submit" className="w-full h-12 text-base" disabled={loading}>
            {loading ? "שומר..." : "שמור ביקור"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default VisitForm;

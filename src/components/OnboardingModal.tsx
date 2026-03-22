import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Settings, Plus, LayoutDashboard, Rocket, ArrowLeft } from "lucide-react";
import logo from "@/assets/logo-2.png";

const STORAGE_KEY = "lucidrent_onboarding_seen";

const steps = [
  {
    id: "welcome",
    title: "ברוכים הבאים ל־LucidRent!",
    content: (
      <div className="space-y-4 text-center">
        <img src={logo} alt="LucidRent" className="h-14 w-auto mx-auto" />
        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
          LucidRent עוזרת לכם לנהל את חיפוש הדירה בצורה מסודרת — להשוות בין נכסים, לעקוב אחרי ביקורים, שאלות ועלויות, ולקבל החלטה טובה יותר.
        </p>
      </div>
    ),
  },
  {
    id: "howto",
    title: "איך מתחילים?",
    content: (
      <div className="space-y-3">
        {[
          { num: 1, text: "הגדירו העדפות חיפוש בהגדרות" },
          { num: 2, text: "הוסיפו דירות שמעניינות אתכם" },
          { num: 3, text: "תעדו ביקורים, שאלות ועלויות" },
          { num: 4, text: "השוו והחליטו מה הכי מתאים" },
        ].map((s) => (
          <div key={s.num} className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
            <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
              {s.num}
            </div>
            <span className="text-sm text-foreground">{s.text}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "actions",
    title: "מה עושים עכשיו?",
    content: null, // rendered inline with buttons
  },
];

const OnboardingModal = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      setOpen(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setOpen(false);
  };

  const next = () => {
    if (step < steps.length - 1) setStep(step + 1);
    else dismiss();
  };

  const goTo = (path: string) => {
    dismiss();
    navigate(path);
  };

  const current = steps[step];

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) dismiss(); }}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-center">{current.title}</DialogTitle>
          <DialogDescription className="sr-only">הנחיות ראשוניות לשימוש ב-LucidRent</DialogDescription>
        </DialogHeader>

        <div className="py-2">
          {current.content}

          {current.id === "actions" && (
            <div className="space-y-2.5">
              <Button onClick={() => goTo("/settings")} variant="outline" className="w-full justify-start gap-3">
                <Settings className="w-4 h-4" />
                הגדרת העדפות חיפוש
              </Button>
              <Button onClick={() => goTo("/properties/new")} variant="outline" className="w-full justify-start gap-3">
                <Plus className="w-4 h-4" />
                הוספת נכס ראשון
              </Button>
              <Button onClick={dismiss} className="w-full gap-2">
                <LayoutDashboard className="w-4 h-4" />
                מעבר ללוח הבקרה
              </Button>
            </div>
          )}
        </div>

        {/* Step dots + navigation */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${i === step ? "bg-primary" : "bg-muted-foreground/25"}`}
              />
            ))}
          </div>

          {current.id !== "actions" && (
            <Button size="sm" onClick={next} className="gap-1.5">
              {step === 0 ? (
                <>
                  <Rocket className="w-3.5 h-3.5" />
                  בואו נתחיל
                </>
              ) : (
                <>
                  המשך
                  <ArrowLeft className="w-3.5 h-3.5" />
                </>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingModal;

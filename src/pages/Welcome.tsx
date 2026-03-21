import { Link } from "react-router-dom";
import { Building2, GitCompareArrows, ClipboardCheck, ShieldAlert, Calculator, Users, ListChecks, Eye, Target, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";

const features = [
  {
    icon: Building2,
    title: "ריכוז כל הדירות במקום אחד",
    desc: "שמרו כל נכס שמצא חן בעיניכם, עם כל הפרטים החשובים — מחיר, מיקום, מצב, ועוד.",
  },
  {
    icon: GitCompareArrows,
    title: "השוואה ברורה בין דירות",
    desc: "השוו מחירים, חדרים, ציון התאמה, מצב תקציבי ועוד — בצורה ויזואלית וברורה.",
  },
  {
    icon: ClipboardCheck,
    title: "מעקב אחרי ביקורים והתרשמות",
    desc: "תעדו כל ביקור עם צ׳קליסט מובנה, הערות אישיות וציון התרשמות.",
  },
  {
    icon: ShieldAlert,
    title: "זיהוי דגלים אדומים וסיכונים",
    desc: "המערכת מסמנת סיכונים ובעיות פוטנציאליות — עוד לפני שחותמים.",
  },
  {
    icon: Calculator,
    title: "חישוב עלות חודשית אמיתית",
    desc: "ראו את התמונה המלאה — שכירות, ועד בית, ארנונה, חשמל, גז ומים.",
  },
];

const steps = [
  { num: "1", title: "מוסיפים דירות", desc: "הוסיפו כל דירה שמעניינת אתכם עם כתובת, מחיר ופרטים בסיסיים." },
  { num: "2", title: "מתעדים ובודקים", desc: "תעדו ביקורים, שאלות לבעלים, עלויות נסתרות ודגלים אדומים." },
  { num: "3", title: "משווים ומחליטים", desc: "השוו בין הנכסים והבינו איזו דירה באמת הכי מתאימה לכם." },
];

const trustPoints = [
  { icon: Users, text: "מתאים לשימוש אישי או זוגי" },
  { icon: ListChecks, text: "עוזר לשמור על סדר לאורך כל החיפוש" },
  { icon: Eye, text: "מציג תמונה ברורה — לא רק רשימת מודעות" },
  { icon: Target, text: "בנוי לקבלת החלטות, לא רק לשמירת לינקים" },
];

const Welcome = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary/10 via-background to-primary/5">
        <div className="container mx-auto px-4 py-20 md:py-28 flex flex-col items-center text-center gap-6">
          <img src={logo} alt="LucidRent" className="h-16 md:h-20 w-auto" />
          <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-2xl">
            הדרך החכמה לנהל את חיפוש הדירה שלכם
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
            נהלו את כל תהליך חיפוש הדירה בצורה מסודרת, חכמה וברורה — ממודעה ראשונה ועד חתימה על חוזה.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <Button size="lg" asChild>
              <Link to="/auth?mode=signup">פתיחת חשבון</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/auth">התחברות</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">מה LucidRent עושה בשבילכם?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl bg-card border border-border p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <f.icon size={22} />
                </div>
                <h3 className="font-semibold text-base">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY ===== */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">למה צריך את זה?</h2>
          <p className="text-muted-foreground leading-loose text-base md:text-lg">
            חיפוש דירה יכול להיות מבולגן, מעייף ומלא בפרטים שקשה לזכור.
            בין שיחות, ביקורים, מחירים, שאלות וחוזים — קל מאוד ללכת לאיבוד.
          </p>
          <p className="text-foreground leading-loose text-base md:text-lg mt-4 font-medium">
            LucidRent נועדה לעשות סדר, לעזור לכם להשוות נכון, ולתת לכם תמונה ברורה לפני שמקבלים החלטה.
          </p>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">איך זה עובד?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {steps.map((s) => (
              <div key={s.num} className="flex flex-col items-center text-center gap-3 p-6">
                <span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                  {s.num}
                </span>
                <h3 className="font-semibold text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TRUST ===== */}
      <section className="py-14 md:py-18">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="flex flex-wrap justify-center gap-3">
            {trustPoints.map((tp) => (
              <div
                key={tp.text}
                className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm shadow-sm"
              >
                <tp.icon size={16} className="text-primary shrink-0" />
                <span>{tp.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 py-16 md:py-20">
        <div className="container mx-auto px-4 text-center flex flex-col items-center gap-5">
          <h2 className="text-2xl md:text-3xl font-bold">מוכנים להתחיל לחפש בצורה מסודרת יותר?</h2>
          <p className="text-muted-foreground max-w-md">
            התחברו או פתחו חשבון והתחילו לנהל את חיפוש הדירה שלכם עם LucidRent.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button size="lg" asChild>
              <Link to="/auth?mode=signup">פתיחת חשבון</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/auth">התחברות</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-6 border-t border-border">
        <div className="container mx-auto px-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <img src={logo} alt="" className="h-5 w-auto opacity-60" />
          <span>LucidRent © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;

import { Link } from "react-router-dom";
import { Building2, GitCompareArrows, ClipboardCheck, ShieldAlert, Calculator, Users, ListChecks, Eye, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import logo from "@/assets/logo.png";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" } as any,
  transition: { duration: 0.5 },
};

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

/* ── Static dashboard mockup ── */
const DashboardMockup = () => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7, delay: 0.4 }}
    className="w-full max-w-4xl mx-auto mt-10 px-2"
  >
    <div className="rounded-xl border border-border bg-card shadow-2xl overflow-hidden [transform:perspective(1200px)_rotateX(2deg)] hover:[transform:perspective(1200px)_rotateX(0deg)] transition-transform duration-500">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 px-4 py-2.5 bg-muted/60 border-b border-border">
        <span className="w-3 h-3 rounded-full bg-destructive/60" />
        <span className="w-3 h-3 rounded-full bg-warning/60" />
        <span className="w-3 h-3 rounded-full bg-accent/60" />
        <span className="flex-1 text-center text-[11px] text-muted-foreground font-medium">LucidRent — לוח בקרה</span>
      </div>

      {/* Mock content */}
      <div className="p-4 md:p-6 space-y-4" dir="rtl">
        {/* Greeting */}
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">שלום, ישראל 👋</p>
          <span className="text-[10px] text-muted-foreground">3 נכסים פעילים</span>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {[
            { label: "נכסים", val: "5" },
            { label: "ביקורים", val: "3" },
            { label: "דגלים", val: "2" },
            { label: "ציון ממוצע", val: "74" },
            { label: "שאלות פתוחות", val: "8" },
            { label: "מועמדים", val: "1" },
          ].map((s) => (
            <div key={s.label} className="rounded-lg bg-secondary/60 p-2 text-center">
              <p className="text-lg font-bold text-primary">{s.val}</p>
              <p className="text-[9px] md:text-[10px] text-muted-foreground leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Property cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {[
            { title: "דירת 3 חד׳ — רמת גן", rent: "₪4,200", score: 82, status: "ביקור נקבע", statusColor: "bg-accent/10 text-accent" },
            { title: "דירת 4 חד׳ — גבעתיים", rent: "₪5,100", score: 68, status: "בבדיקה", statusColor: "bg-primary/10 text-primary" },
          ].map((p) => (
            <div key={p.title} className="rounded-lg border border-border bg-card p-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{p.title}</p>
                <p className="text-[10px] text-muted-foreground">{p.rent} לחודש</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.statusColor}`}>{p.status}</span>
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{p.score}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
);

const Welcome = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary/10 via-background to-primary/5">
        <div className="container mx-auto px-4 py-20 md:py-28 flex flex-col items-center text-center gap-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="flex flex-col items-center gap-6">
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
          </motion.div>

          <DashboardMockup />
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.h2 {...fadeUp} className="text-2xl md:text-3xl font-bold text-center mb-10">מה LucidRent עושה בשבילכם?</motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl bg-card border border-border p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <f.icon size={22} />
                </div>
                <h3 className="font-semibold text-base">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY ===== */}
      <section className="py-16 md:py-20">
        <motion.div {...fadeUp} className="container mx-auto px-4 max-w-2xl text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">למה צריך את זה?</h2>
          <p className="text-muted-foreground leading-loose text-base md:text-lg">
            חיפוש דירה יכול להיות מבולגן, מעייף ומלא בפרטים שקשה לזכור.
            בין שיחות, ביקורים, מחירים, שאלות וחוזים — קל מאוד ללכת לאיבוד.
          </p>
          <p className="text-foreground leading-loose text-base md:text-lg mt-4 font-medium">
            LucidRent נועדה לעשות סדר, לעזור לכם להשוות נכון, ולתת לכם תמונה ברורה לפני שמקבלים החלטה.
          </p>
        </motion.div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="bg-secondary/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.h2 {...fadeUp} className="text-2xl md:text-3xl font-bold text-center mb-10">איך זה עובד?</motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
                className="flex flex-col items-center text-center gap-3 p-6"
              >
                <span className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
                  {s.num}
                </span>
                <h3 className="font-semibold text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TRUST ===== */}
      <section className="py-14 md:py-18">
        <motion.div {...fadeUp} className="container mx-auto px-4 max-w-3xl">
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
        </motion.div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 py-16 md:py-20">
        <motion.div {...fadeUp} className="container mx-auto px-4 text-center flex flex-col items-center gap-5">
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
        </motion.div>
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

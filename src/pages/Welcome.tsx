import { Link } from "react-router-dom";
import { Building2, GitCompareArrows, ClipboardCheck, ShieldAlert, Calculator, Users, ListChecks, Eye, Target, ArrowLeft, Compass, Key, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import logo from "@/assets/logo-2.png";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" } as any,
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
    title: "השוואה חכמה בין נכסים",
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
  {
    icon: BarChart3,
    title: "קבלת החלטות מסודרת",
    desc: "ציון התאמה חכם, עלות מול תקציב, ודגלים אדומים — הכל בתמונה אחת ברורה.",
  },
];

const steps = [
  { num: "1", icon: Building2, title: "מוסיפים דירות", desc: "הוסיפו כל דירה שמעניינת אתכם עם כתובת, מחיר ופרטים בסיסיים." },
  { num: "2", icon: ClipboardCheck, title: "מתעדים ובודקים", desc: "תעדו ביקורים, שאלות לבעלים, עלויות נסתרות ודגלים אדומים." },
  { num: "3", icon: Target, title: "משווים ומחליטים", desc: "השוו בין הנכסים והבינו איזו דירה באמת הכי מתאימה לכם." },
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
    transition={{ duration: 0.7, delay: 0.5 }}
    className="w-full max-w-4xl mx-auto mt-12 px-2"
  >
    <div className="rounded-2xl border border-border/60 bg-card shadow-elevated overflow-hidden [transform:perspective(1200px)_rotateX(2deg)] hover:[transform:perspective(1200px)_rotateX(0deg)] transition-transform duration-500">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-dark border-b border-border/20">
        <span className="w-2.5 h-2.5 rounded-full bg-destructive/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-warning/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
        <span className="flex-1 text-center text-[11px] text-muted-foreground/60 font-medium">LucidRent — לוח בקרה</span>
      </div>

      {/* Mock content */}
      <div className="p-5 md:p-7 space-y-4" dir="rtl">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">שלום, ישראל 👋</p>
          <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-2.5 py-0.5">3 נכסים פעילים</span>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {[
            { label: "נכסים", val: "5" },
            { label: "ביקורים", val: "3" },
            { label: "דגלים", val: "2" },
            { label: "ציון ממוצע", val: "74" },
            { label: "שאלות פתוחות", val: "8" },
            { label: "מועמדים", val: "1" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-muted/60 p-2.5 text-center">
              <p className="text-lg font-bold text-primary">{s.val}</p>
              <p className="text-[9px] md:text-[10px] text-muted-foreground leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {[
            { title: "דירת 3 חד׳ — רמת גן", rent: "₪4,200", score: 82, status: "ביקור נקבע", statusColor: "bg-primary/10 text-primary" },
            { title: "דירת 4 חד׳ — גבעתיים", rent: "₪5,100", score: 68, status: "בבדיקה", statusColor: "bg-warning/10 text-warning" },
          ].map((p) => (
            <div key={p.title} className="rounded-xl border border-border/60 bg-card p-3.5 flex items-center justify-between gap-3 shadow-card">
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{p.title}</p>
                <p className="text-[10px] text-muted-foreground">{p.rent} לחודש</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium ${p.statusColor}`}>{p.status}</span>
                <span className="w-9 h-9 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{p.score}</span>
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
      <section className="relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 bg-gradient-to-bl from-primary/8 via-background to-primary/4" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
        
        <div className="relative container mx-auto px-4 py-16 md:py-24 flex flex-col items-center text-center gap-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.6 }} 
            className="flex flex-col items-center gap-6"
          >
            {/* Logo */}
            <div className="relative">
              <img src={logo} alt="LucidRent" className="h-24 md:h-32 w-auto drop-shadow-lg" />
            </div>

            {/* Headline */}
            <div className="space-y-4 max-w-2xl">
              <h1 className="text-3xl md:text-5xl lg:text-[3.25rem] font-extrabold leading-tight tracking-tight">
                הדרך החכמה לנהל את
                <br />
                <span className="text-primary">חיפוש הדירה</span> שלכם
              </h1>
              <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
                הפסיקו לרדוף אחרי מודעות — נהלו נכסים, ביקורים, שאלות, עלויות וסיכונים במקום אחד, וקבלו החלטות טובות יותר.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <Button size="lg" className="text-base px-8 h-12 shadow-card hover:shadow-card-hover transition-shadow" asChild>
                <Link to="/auth?mode=signup">
                  התחילו עכשיו
                  <ArrowLeft className="w-4 h-4 mr-1" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8 h-12 border-border/80" asChild>
                <Link to="/auth">התחברות</Link>
              </Button>
            </div>
          </motion.div>

          <DashboardMockup />
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-16 md:py-24 bg-card border-y border-border/40">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">מה LucidRent עושה בשבילכם?</h2>
            <p className="text-muted-foreground max-w-md mx-auto">כל הכלים שצריך כדי לחפש דירה בצורה חכמה ומסודרת</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                className="rounded-xl bg-background border border-border/60 p-5 flex flex-col gap-3 shadow-card hover:shadow-card-hover transition-all duration-200 group"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <f.icon size={20} />
                </div>
                <h3 className="font-semibold text-[15px]">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHY ===== */}
      <section className="py-16 md:py-24">
        <motion.div {...fadeUp} className="container mx-auto px-4 max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Compass size={16} />
            למה צריך את זה?
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-6">חיפוש דירה יכול להיות מסודר</h2>
          <p className="text-muted-foreground leading-loose text-base md:text-lg">
            בין טלפונים, ביקורים, מחירים, שאלות וחוזים — קל מאוד ללכת לאיבוד.
            חיפוש דירה מבולגן, מתיש ומלא בפרטים שקשה לזכור.
          </p>
          <p className="text-foreground leading-loose text-base md:text-lg mt-4 font-medium">
            LucidRent עוזרת לכם לעשות סדר, להשוות נכון, ולתת לכם תמונה ברורה — לפני שמקבלים החלטה.
          </p>
        </motion.div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-16 md:py-24 bg-card border-y border-border/40">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">איך זה עובד?</h2>
            <p className="text-muted-foreground">שלושה צעדים פשוטים לחיפוש חכם</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
                className="flex flex-col items-center text-center gap-4 p-6"
              >
                <div className="relative">
                  <span className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold shadow-card">
                    {s.num}
                  </span>
                </div>
                <h3 className="font-bold text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TRUST ===== */}
      <section className="py-14 md:py-20">
        <motion.div {...fadeUp} className="container mx-auto px-4 max-w-3xl">
          <div className="flex flex-wrap justify-center gap-3">
            {trustPoints.map((tp) => (
              <div
                key={tp.text}
                className="flex items-center gap-2.5 rounded-full border border-border/60 bg-card px-5 py-2.5 text-sm shadow-card"
              >
                <tp.icon size={16} className="text-primary shrink-0" />
                <span className="font-medium">{tp.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-primary/4" />
        <motion.div {...fadeUp} className="relative container mx-auto px-4 text-center flex flex-col items-center gap-6">
          <Key className="w-10 h-10 text-primary/60" />
          <h2 className="text-2xl md:text-3xl font-bold">מוכנים לחפש דירה בצורה חכמה?</h2>
          <p className="text-muted-foreground max-w-md text-base">
            התחברו או פתחו חשבון והתחילו לנהל את חיפוש הדירה שלכם עם LucidRent.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button size="lg" className="text-base px-8 h-12 shadow-card" asChild>
              <Link to="/auth?mode=signup">פתיחת חשבון</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8 h-12 border-border/80" asChild>
              <Link to="/auth">התחברות</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-6 border-t border-border/40 bg-card">
        <div className="container mx-auto px-4 flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <img src={logo} alt="" className="h-6 w-auto opacity-50" />
          <span>LucidRent © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;

import {
  Building2, Search, Users, GitCompare, MapPin, AlertTriangle,
  Bell, ClipboardCheck, CheckCircle2, Lightbulb, RefreshCw,
  HelpCircle, Rocket, ListChecks, MessageCircleQuestion, DollarSign,
  Star, Eye, Plus, Settings
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from "@/components/ui/accordion";
import logo from "@/assets/logo-2.png";

const gettingStartedSteps = [
  { num: 1, title: "הגדירו העדפות", desc: "הגדירו תקציב, אזור מועדף ודרישות בסיסיות בהגדרות", icon: Settings },
  { num: 2, title: "הוסיפו נכסים", desc: "הוסיפו דירות שמעניינות אתכם עם הפרטים הבסיסיים", icon: Plus },
  { num: 3, title: "תעדו ביקורים ושאלות", desc: "עדכנו מידע אחרי כל שיחה או ביקור בדירה", icon: ClipboardCheck },
  { num: 4, title: "השוו והחליטו", desc: "השוו בין הדירות וקבלו החלטה מבוססת נתונים", icon: GitCompare },
];

const featureCards = [
  { title: "ניהול נכסים", desc: "ריכוז כל הדירות במקום אחד — כתובת, מחיר, מאפיינים, תמונות ועוד", icon: Building2 },
  { title: "ביקורים ותיעוד", desc: "תעדו ביקורים עם צ׳קליסט מובנה, התרשמות כללית ותמונות", icon: Eye },
  { title: "אנשי קשר", desc: "נהלו מתווכים, בעלי דירות ואנשי קשר רלוונטיים לכל נכס", icon: Users },
  { title: "שאלות ומעקבים", desc: "עקבו אחרי שאלות פתוחות ותזכורות לכל דירה", icon: MessageCircleQuestion },
  { title: "דגלים אדומים", desc: "סמנו סיכונים ובעיות פוטנציאליות בכל נכס", icon: AlertTriangle },
  { title: "השוואה חכמה", desc: "השוו בין דירות לפי עלות, מאפיינים וציוני התאמה", icon: GitCompare },
  { title: "מפת חיפוש", desc: "צפו בכל הנכסים על המפה וסננו לפי קריטריונים", icon: MapPin },
  { title: "לפני חתימה", desc: "צ׳קליסט מסודר של כל מה שצריך לבדוק לפני החתימה על חוזה", icon: ClipboardCheck },
];

const faqItems = [
  { q: "איך מוסיפים נכס חדש?", a: "לחצו על כפתור ״+ נכס חדש״ בדף הנכסים או בלוח הבקרה. מלאו את השדות הבסיסיים — כותרת, עיר, רחוב ומחיר — ושמרו. תוכלו להשלים פרטים נוספים מאוחר יותר." },
  { q: "איך עורכים נכס קיים?", a: "היכנסו לדף הנכס ולחצו על כפתור העריכה. תוכלו לעדכן את כל הפרטים, המאפיינים, העלויות והערות." },
  { q: "מה ההבדל בין מועדפת, מועמדת מובילה ורשימת מועמדים?", a: "מועדפת — דירה שאהבתם במיוחד. מועמדת מובילה — דירה שנמצאת בראש הרשימה שלכם. רשימת מועמדים — דירות שעדיין בתהליך בדיקה." },
  { q: "למה חשוב לעדכן ביקורים ושאלות?", a: "ביקורים ושאלות עוזרים לכם לזכור פרטים חשובים, להשוות בצורה מדויקת ולקבל החלטה מושכלת יותר." },
  { q: "מה זה ציון התאמה?", a: "ציון ההתאמה מחושב לפי ההעדפות שהגדרתם — תקציב, גודל, מאפיינים ועוד. ככל שהדירה מתאימה יותר, הציון גבוה יותר." },
  { q: "מה זה אחוז השלמת מידע?", a: "אחוז השלמת המידע מראה כמה מהפרטים החשובים מולאו עבור כל דירה. מומלץ להשלים כמה שיותר לפני קבלת החלטה." },
  { q: "איך משתמשים בהשוואה בין דירות?", a: "היכנסו לדף ההשוואה ובחרו 2-3 דירות. המערכת תציג טבלת השוואה ברורה לפי קריטריונים שונים." },
  { q: "איך משתמשים במפת החיפוש?", a: "היכנסו לדף המפה כדי לראות את כל הנכסים על מפה אינטראקטיבית. השתמשו בפילטרים כדי לסנן לפי תקציב, ממ״ד ועוד." },
  { q: "האם אפשר להשתמש באפליקציה בזוג?", a: "כן! מרחב החיפוש משותף, כך ששני בני הזוג יכולים לעדכן נכסים, ביקורים ודירוגים באותו מרחב עבודה." },
  { q: "איך יוצרים שדה מותאם אישית?", a: "היכנסו להגדרות → הגדרות שדות ולחצו ״+ שדה חדש״. בחרו סוג, שם ובאילו הקשרים השדה ישמש." },
  { q: "מה עושים אם חסר מידע על דירה?", a: "היכנסו לדף הנכס, בדקו את אחוז ההשלמה ומלאו את השדות החסרים. תוכלו גם להוסיף שאלות פתוחות שצריך לברר." },
  { q: "איך מוסיפים תמונות?", a: "היכנסו לדף הנכס ועברו ללשונית המדיה. תוכלו להעלות תמונות וסרטונים ישירות מהמכשיר." },
];

const tips = [
  "עדכנו כל דירה מיד אחרי שיחה או ביקור — ככה לא תשכחו פרטים חשובים",
  "השלימו פרטים חסרים לפני שמבצעים השוואה — התוצאה תהיה מדויקת יותר",
  "סמנו מועמדות מובילות כדי לא ללכת לאיבוד בתהליך",
  "עברו על רשימת ״לפני חתימה״ לפני קבלת החלטה סופית",
  "השתמשו בדגלים אדומים כדי לתעד סיכונים ובעיות פוטנציאליות",
  "הוסיפו אנשי קשר לכל נכס כדי לדעת למי לפנות",
];

const Help = () => {
  return (
    <div className="space-y-8 pb-8" dir="rtl">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">מרכז העזרה</h1>
          <p className="text-sm text-muted-foreground">כל מה שצריך לדעת כדי להפיק את המקסימום מ־LucidRent</p>
        </div>
      </div>

      {/* Section A — What is LucidRent */}
      <Card className="border-primary/20 bg-gradient-to-bl from-primary/5 to-transparent">
        <CardContent className="p-6 flex items-start gap-4">
          <img src={logo} alt="LucidRent" className="h-12 w-auto flex-shrink-0 mt-1" />
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-foreground">מהי LucidRent?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              LucidRent היא אפליקציה חכמה לניהול חיפוש דירה בישראל.
              האפליקציה עוזרת לכם לרכז דירות, להשוות ביניהן, לעקוב אחרי ביקורים, לנהל שאלות ולזהות סיכונים —
              כדי שתקבלו החלטה טובה, מסודרת וברורה יותר.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Section B — Getting started */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Rocket className="w-5 h-5 text-primary" />
          מאיפה מתחילים?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {gettingStartedSteps.map((step) => (
            <Card key={step.num} className="relative overflow-hidden">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {step.num}
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{step.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{step.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Section C — How to use */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <ListChecks className="w-5 h-5 text-primary" />
          איך משתמשים באפליקציה?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {featureCards.map((feat) => (
            <Card key={feat.title}>
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <feat.icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{feat.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{feat.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Section D — FAQ */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <MessageSquareQuestion className="w-5 h-5 text-primary" />
          שאלות נפוצות
        </h2>
        <Card>
          <CardContent className="p-4">
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className={i === faqItems.length - 1 ? "border-b-0" : ""}>
                  <AccordionTrigger className="text-sm font-medium text-foreground text-right hover:no-underline py-3">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed pr-0">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </section>

      {/* Section E — Tips */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-warning" />
          טיפים לשימוש חכם
        </h2>
        <Card>
          <CardContent className="p-4 space-y-3">
            {tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground leading-relaxed">{tip}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Section F — Troubleshooting */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-muted-foreground" />
          אם משהו לא עובד
        </h2>
        <Card>
          <CardContent className="p-5 space-y-2.5">
            {[
              "רעננו את הדף ובדקו אם הפעולה הושלמה",
              "ודאו שנבחר מרחב חיפוש פעיל",
              "בדקו שהשדות הנדרשים מולאו",
              "אם התקלה נמשכת, ניתן לפנות דרך פרטי הקשר בתחתית האפליקציה",
            ].map((line, i) => (
              <p key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-foreground font-bold">•</span>
                {line}
              </p>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Help;

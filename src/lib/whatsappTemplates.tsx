/** Normalize an Israeli phone number to international format for WhatsApp */
export function normalizePhoneForWhatsApp(phone: string): string | null {
  const digits = phone.replace(/[\s\-\(\)\.]/g, "");
  if (/^\+972\d{8,9}$/.test(digits)) return digits.replace("+", "");
  if (/^972\d{8,9}$/.test(digits)) return digits;
  if (/^0[5]\d{8}$/.test(digits)) return "972" + digits.slice(1);
  if (/^0[2-9]\d{7,8}$/.test(digits)) return "972" + digits.slice(1);
  return null;
}

export function isLikelyMobile(phone: string): boolean {
  const digits = phone.replace(/[\s\-\(\)\.]/g, "");
  return /^(0?5\d{8}|(\+?972)5\d{8})$/.test(digits);
}

export const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export interface WhatsAppTemplateContext {
  contactName?: string;
  propertyAddress?: string;
  userName?: string;
}

export interface WhatsAppTemplate {
  id: string;
  label_he: string;
  buildMessage: (ctx: WhatsAppTemplateContext) => string;
}

const name = (ctx: WhatsAppTemplateContext) => ctx.contactName || "";
const addr = (ctx: WhatsAppTemplateContext) => ctx.propertyAddress || "הדירה";

export const whatsappTemplates: WhatsAppTemplate[] = [
  {
    id: "schedule_visit",
    label_he: "תיאום ביקור",
    buildMessage: (ctx) =>
      `שלום${name(ctx) ? " " + name(ctx) : ""}, ראיתי את הדירה ב${addr(ctx)} ואשמח לתאם ביקור. מתי נוח?`,
  },
  {
    id: "request_info",
    label_he: "פרטים נוספים",
    buildMessage: (ctx) =>
      `שלום${name(ctx) ? " " + name(ctx) : ""}, אשמח לפרטים נוספים על הדירה ב${addr(ctx)} — גודל, מצב, תאריך כניסה.`,
  },
  {
    id: "costs",
    label_he: "עלויות נלוות",
    buildMessage: (ctx) =>
      `שלום${name(ctx) ? " " + name(ctx) : ""}, אשמח לדעת מה גובה ועד הבית, ארנונה ועלויות נוספות בדירה ב${addr(ctx)}.`,
  },
  {
    id: "draft_contract",
    label_he: "טיוטת חוזה",
    buildMessage: (ctx) =>
      `שלום${name(ctx) ? " " + name(ctx) : ""}, אנחנו מעוניינים בדירה ב${addr(ctx)}. האם אפשר לקבל טיוטת חוזה?`,
  },
  {
    id: "follow_up",
    label_he: "מעקב",
    buildMessage: (ctx) =>
      `שלום${name(ctx) ? " " + name(ctx) : ""}, רציתי לעקוב בנוגע לדירה ב${addr(ctx)}. האם יש עדכונים?`,
  },
  {
    id: "rejection",
    label_he: "דחייה מנומסת",
    buildMessage: (ctx) =>
      `שלום${name(ctx) ? " " + name(ctx) : ""}, תודה על ההיכרות. החלטנו לא להתקדם עם הדירה ב${addr(ctx)}. בהצלחה!`,
  },
  {
    id: "availability",
    label_he: "בירור זמינות",
    buildMessage: (ctx) =>
      `שלום, האם הדירה ב${addr(ctx)} עדיין פנויה?`,
  },
];

export function buildWhatsAppUrl(phone: string, message?: string): string | null {
  const normalized = normalizePhoneForWhatsApp(phone);
  if (!normalized) return null;
  let url = `https://wa.me/${normalized}`;
  if (message) url += `?text=${encodeURIComponent(message)}`;
  return url;
}

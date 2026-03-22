// Shared status colors, budget utilities, severity colors

export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

export const statusColors: Record<string, string> = {
  "חדש": "bg-primary/10 text-primary border-primary/20",
  "ליצירת קשר": "bg-warning/10 text-warning border-warning/20",
  "ביקור נקבע": "bg-accent/10 text-accent border-accent/20",
  "בוקר": "bg-accent/10 text-accent border-accent/20",
  "בבדיקה": "bg-primary/10 text-primary border-primary/20",
  "במשא ומתן": "bg-warning/10 text-warning border-warning/20",
  "מועמד מוביל": "bg-success/10 text-success border-success/20",
  "נחתם": "bg-success/10 text-success border-success/20",
  "נדחה": "bg-destructive/10 text-destructive border-destructive/20",
};

export const budgetBadgeClass = (status: string | null): string => {
  if (!status) return "";
  if (status === "במסגרת התקציב") return "text-success border-success/30 bg-success/5";
  if (status === "גבולי") return "text-warning border-warning/30 bg-warning/5";
  return "text-destructive border-destructive/30 bg-destructive/5";
};

export const budgetLabel = (status: string | null): string => {
  if (status === "במסגרת התקציב") return "במסגרת";
  if (status === "גבולי") return "גבולי";
  if (status === "מעל התקציב") return "מעל";
  return "";
};

export const severityColors: Record<string, string> = {
  "נמוכה": "bg-muted text-muted-foreground border-border",
  "בינונית": "bg-warning/10 text-warning border-warning/20",
  "גבוהה": "bg-destructive/10 text-destructive border-destructive/20",
  "קריטית": "bg-destructive text-destructive-foreground border-destructive",
};

export const allStatuses = [
  "חדש", "ליצירת קשר", "ביקור נקבע", "בוקר", "בבדיקה",
  "במשא ומתן", "מועמד מוביל", "נחתם", "נדחה",
];

export const translateAuthError = (msg: string): string => {
  const map: Record<string, string> = {
    "Invalid login credentials": "פרטי התחברות שגויים",
    "User already registered": "משתמש כבר רשום במערכת. אם קיבלת הזמנה, לחצו על ״שכחתי סיסמה״ כדי להגדיר סיסמה ולהתחבר.",
    "Email not confirmed": "האימייל עדיין לא אומת — בדקו את תיבת הדואר",
    "Password should be at least 6 characters": "הסיסמה חייבת להכיל לפחות 6 תווים",
    "Signup requires a valid password": "נדרשת סיסמה תקינה",
    "Unable to validate email address: invalid format": "כתובת האימייל אינה תקינה",
  };
  return map[msg] || msg;
};

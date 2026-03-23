// Shared status colors, budget utilities, severity colors

export const GOOGLE_MAPS_API_KEY = ""; // Fetched at runtime via edge function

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

// Concrete hex colors for gradients and SVG fills (CSS vars can't be used in inline styles)
export const statusGradients: Record<string, { from: string; to: string; text: string; accent: string }> = {
  "חדש":           { from: "#e0f2fe", to: "#bae6fd", text: "#0369a1", accent: "#0ea5e9" },
  "ליצירת קשר":   { from: "#fef9c3", to: "#fef08a", text: "#854d0e", accent: "#ca8a04" },
  "ביקור נקבע":   { from: "#dbeafe", to: "#bfdbfe", text: "#1e40af", accent: "#3b82f6" },
  "בוקר":          { from: "#ede9fe", to: "#ddd6fe", text: "#5b21b6", accent: "#7c3aed" },
  "בבדיקה":        { from: "#d1fae5", to: "#a7f3d0", text: "#065f46", accent: "#059669" },
  "במשא ומתן":    { from: "#ffedd5", to: "#fed7aa", text: "#7c2d12", accent: "#ea580c" },
  "מועמד מוביל":  { from: "#dcfce7", to: "#bbf7d0", text: "#14532d", accent: "#16a34a" },
  "נחתם":          { from: "#d1fae5", to: "#a7f3d0", text: "#065f46", accent: "#059669" },
  "נדחה":          { from: "#fee2e2", to: "#fecaca", text: "#7f1d1d", accent: "#dc2626" },
};

// Single fill color per status — used in Recharts charts
export const statusFillColors: Record<string, string> = {
  "חדש":           "#0ea5e9",
  "ליצירת קשר":   "#ca8a04",
  "ביקור נקבע":   "#3b82f6",
  "בוקר":          "#7c3aed",
  "בבדיקה":        "#059669",
  "במשא ומתן":    "#ea580c",
  "מועמד מוביל":  "#16a34a",
  "נחתם":          "#059669",
  "נדחה":          "#dc2626",
};

export const translateAuthError = (msg: string): string => {
  const map: Record<string, string> = {
    "Invalid login credentials": "פרטי התחברות שגויים",
    "User already registered": "משתמש כבר רשום במערכת. אם קיבלת הזמנה, לחצו על ״שכחתי סיסמה״ כדי להגדיר סיסמה ולהתחבר.",
    "Email not confirmed": "האימייל עדיין לא אומת — בדקו את תיבת הדואר",
    "Password should be at least 6 characters": "הסיסמה חייבת להכיל לפחות 6 תווים",
    "Signup requires a valid password": "נדרשת סיסמה תקינה",
    "Unable to validate email address: invalid format": "כתובת האימייל אינה תקינה",
    "Email rate limit exceeded": "יותר מדי ניסיונות — נסו שוב מאוחר יותר",
    "For security purposes, you can only request this after": "נסו שוב בעוד מספר דקות",
  };
  // Match known errors; never expose raw backend messages
  for (const [key, value] of Object.entries(map)) {
    if (msg.includes(key)) return value;
  }
  return "אירעה שגיאה — נסו שוב מאוחר יותר";
};

import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { translateAuthError } from "@/lib/constants";
import { rateLimitAuth, rateLimitResend } from "@/lib/rateLimiter";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import logo from "@/assets/logo-2.png";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(searchParams.get("mode") !== "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsLogin(searchParams.get("mode") !== "signup");
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Client-side rate limiting
    const action = isLogin ? "login" : "signup";
    if (rateLimitAuth(action)) {
      setError("יותר מדי ניסיונות — נסו שוב בעוד דקה");
      return;
    }

    // Input length validation
    if (email.length > 254) {
      setError("כתובת האימייל ארוכה מדי");
      return;
    }
    if (password.length > 128) {
      setError("הסיסמה ארוכה מדי");
      return;
    }
    if (!isLogin && displayName.length > 100) {
      setError("השם ארוך מדי (מקסימום 100 תווים)");
      return;
    }

    setLoading(true);

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setError(translateAuthError(error.message));
      else navigate("/");
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: displayName.trim() } },
      });
      if (error) setError(translateAuthError(error.message));
      else if (data.session) navigate("/");
      else setSignupSuccess(true);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative">
      <div className="absolute inset-0 bg-gradient-to-bl from-primary/6 via-background to-primary/3" />
      
      <div className="w-full max-w-md space-y-4 relative z-10">
        <Link
          to="/welcome"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowRight size={16} />
          חזרה לעמוד הראשי
        </Link>

        <Card className="animate-slide-up shadow-elevated border-border/50">
          <CardHeader className="text-center space-y-3 pb-2">
            <div className="mx-auto">
              <img src={logo} alt="LucidRent" className="h-16 w-auto mx-auto" />
            </div>
            <CardTitle className="text-2xl font-bold">
              {isLogin ? "התחברות" : "הרשמה"}
            </CardTitle>
            <CardDescription className="text-sm">
              {isLogin
                ? "ברוכים הבאים ל־LucidRent"
                : "צרו חשבון חדש והתחילו לנהל את חיפוש הדירה"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {signupSuccess ? (
              <div className="text-center space-y-3 py-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-lg font-semibold">ההרשמה הושלמה!</p>
                <p className="text-sm text-muted-foreground">שלחנו אליך מייל לאימות החשבון. בדקו את תיבת הדואר הנכנס.</p>
                <Button variant="outline" onClick={() => { setSignupSuccess(false); setIsLogin(true); }}>
                  חזרה להתחברות
                </Button>
                <button
                  type="button"
                  onClick={async () => {
                    if (rateLimitResend()) {
                      toast.error("נסו שוב בעוד כמה דקות");
                      return;
                    }
                    const { error } = await supabase.auth.resend({ type: "signup", email });
                    if (error) toast.error("שגיאה בשליחה חוזרת");
                    else toast.success("המייל נשלח שוב!");
                  }}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors block mx-auto"
                >
                  לא מצאת את המייל? שלח שוב
                </button>
              </div>
            ) : (
            <>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="name">שם מלא</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="מיכאל ישראלי"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                    className="h-11"
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">אימייל</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  dir="ltr"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">סיסמה</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  dir="ltr"
                  minLength={6}
                  className="h-11"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive text-center bg-destructive/5 rounded-lg py-2 px-3">{error}</p>
              )}
              <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={loading}>
                {loading ? "טוען..." : isLogin ? "התחברות" : "הרשמה"}
              </Button>
            </form>
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">או</span></div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full h-11 gap-2"
              onClick={async () => {
                const { error } = await lovable.auth.signInWithOAuth("google", {
                  redirect_uri: window.location.origin,
                });
                if (error) toast.error("שגיאה בהתחברות עם Google");
              }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              התחברות עם Google
            </Button>
            {isLogin && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={async () => {
                    if (!email) {
                      toast.error("הזינו את כתובת האימייל שלכם קודם");
                      return;
                    }
                    if (rateLimitResend()) {
                      toast.error("נסו שוב בעוד כמה דקות");
                      return;
                    }
                    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
                      redirectTo: `${window.location.origin}/reset-password`,
                    });
                    if (error) toast.error("שגיאה בשליחת מייל לאיפוס סיסמה");
                    else toast.success("נשלח מייל לאיפוס סיסמה — בדקו את תיבת הדואר");
                  }}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  שכחתי סיסמה
                </button>
              </div>
            )}
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => { setIsLogin(!isLogin); setError(""); }}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isLogin ? "אין לכם חשבון? הירשמו כאן" : "כבר יש לכם חשבון? התחברו"}
              </button>
            </div>
            </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;

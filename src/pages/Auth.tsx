import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { translateAuthError } from "@/lib/constants";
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
    setLoading(true);

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(translateAuthError(error.message));
      else navigate("/");
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } },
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
            <div className="mt-5 text-center">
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

import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Building2, Users, Settings, GitCompare, MapPin, Mail, Linkedin, HelpCircle, Download, X, UserCircle, Sun, Moon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/hooks/useWorkspace";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import logo from "@/assets/logo-2.png";

const navItems = [
  { path: "/", label: "ראשי", icon: LayoutDashboard },
  { path: "/properties", label: "נכסים", icon: Building2 },
  { path: "/contacts", label: "אנשי קשר", icon: Users },
  { path: "/map", label: "מפה", icon: MapPin },
  { path: "/compare", label: "השוואה", icon: GitCompare },
  { path: "/help", label: "עזרה", icon: HelpCircle },
  { path: "/settings", label: "הגדרות", icon: Settings },
];

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { workspaceId, loading: wsLoading, error: wsError, refresh } = useWorkspace();

  const { canInstall, promptInstall, dismiss } = usePwaInstall();
  const { isDark, toggle: toggleTheme } = useTheme();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate("/welcome");
  };

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  if (wsLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <img src={logo} alt="LucidRent" className="h-12 w-auto animate-pulse" />
        <p className="text-muted-foreground text-sm">מכינים את סביבת העבודה...</p>
      </div>
    );
  }

  if (wsError || !workspaceId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4 px-4 text-center">
        <img src={logo} alt="LucidRent" className="h-12 w-auto" />
        <p className="text-foreground font-semibold">שגיאה בטעינת סביבת העבודה</p>
        <p className="text-sm text-muted-foreground">{wsError || "לא נמצאה סביבת עבודה"}</p>
        <Button onClick={refresh} variant="outline">נסו שוב</Button>
      </div>
    );
  }

  return (
    <WorkspaceProvider workspaceId={workspaceId}>
      <div className="min-h-screen bg-background flex flex-col">
        {/* PWA Install Banner */}
        {canInstall && (
          <div className="sticky top-0 z-50 bg-primary text-primary-foreground px-4 py-2 flex items-center justify-between gap-3" dir="rtl">
            <div className="flex items-center gap-2 min-w-0">
              <Download className="w-4 h-4 shrink-0" />
              <span className="text-sm font-medium truncate">הוסיפו את LucidRent למסך הבית</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="secondary" className="h-7 text-xs px-3" onClick={promptInstall}>
                התקן
              </Button>
              <button onClick={dismiss} aria-label="סגור" className="p-1 rounded hover:bg-primary-foreground/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Top brand bar */}
        <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border/60 shadow-card">
          <div className="max-w-4xl mx-auto flex items-center justify-between h-14 px-4">
            <div
              className="flex items-center gap-2.5 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <img src={logo} alt="LucidRent" className="h-8 w-auto" />
              <span className="text-base font-bold text-foreground tracking-tight">LucidRent</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                aria-label={isDark ? "מצב בהיר" : "מצב כהה"}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={() => navigate("/profile")}
                className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                aria-label="פרופיל אישי"
              >
                <UserCircle className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-destructive/70 hover:text-destructive hover:bg-destructive/10 transition-colors"
                aria-label="התנתקות"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 pb-20 px-4 pt-6 max-w-4xl mx-auto w-full">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-border/40 bg-card/50 pb-20" dir="rtl">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} כל הזכויות שמורות, LucidRent</span>
            <div className="flex items-center gap-2">
              <a
                href="mailto:michaelpalmor@gmail.com"
                className="hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-muted"
                title="שלח אימייל"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/michaelpalmor/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors p-1.5 rounded-lg hover:bg-muted"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </footer>

        <nav className="fixed bottom-0 inset-x-0 bg-card/95 backdrop-blur-sm border-t border-border/60 shadow-elevated z-50">
          <div className="max-w-4xl mx-auto flex justify-around items-center h-16">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all min-w-0",
                    active
                      ? "text-primary bg-primary/8"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", active && "stroke-[2.5]")} />
                  <span className="text-[10px] font-medium truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </WorkspaceProvider>
  );
};

export default AppLayout;

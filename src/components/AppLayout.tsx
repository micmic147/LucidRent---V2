import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Building2, Users, Settings, GitCompare, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "@/assets/logo.png";

const navItems = [
  { path: "/", label: "ראשי", icon: LayoutDashboard },
  { path: "/properties", label: "נכסים", icon: Building2 },
  { path: "/contacts", label: "אנשי קשר", icon: Users },
  { path: "/map", label: "מפה", icon: MapPin },
  { path: "/compare", label: "השוואה", icon: GitCompare },
  { path: "/settings", label: "הגדרות", icon: Settings },
];

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top brand bar */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto flex items-center justify-between h-12 px-4">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <img src={logo} alt="LucidRent" className="h-7 w-auto" />
            <span className="text-base font-bold text-foreground tracking-tight">LucidRent</span>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 px-4 pt-5 max-w-4xl mx-auto w-full">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-card border-t border-border shadow-lg z-50">
        <div className="max-w-4xl mx-auto flex justify-around items-center h-16">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-colors min-w-0",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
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
  );
};

export default AppLayout;

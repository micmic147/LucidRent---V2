import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import logo from "@/assets/logo.png";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4 px-4">
        <img src={logo} alt="LucidRent" className="h-12 w-auto mx-auto mb-2" />
        <h1 className="text-5xl font-bold text-foreground">404</h1>
        <p className="text-lg text-muted-foreground">הדף שחיפשתם לא נמצא</p>
        <a
          href="/"
          className="inline-block mt-2 text-primary underline hover:text-primary/90 transition-colors"
        >
          חזרה לדף הראשי
        </a>
      </div>
    </div>
  );
};

export default NotFound;

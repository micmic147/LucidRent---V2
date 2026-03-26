import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { OnboardingGate } from "@/components/OnboardingGate";
import AppLayout from "@/components/AppLayout";
import Welcome from "@/pages/Welcome";
import Auth from "@/pages/Auth";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";
import Properties from "@/pages/Properties";
import AddProperty from "@/pages/AddProperty";
import PropertyDetail from "@/pages/PropertyDetail";
import PropertyEdit from "@/pages/PropertyEdit";
import Contacts from "@/pages/Contacts";
import Compare from "@/pages/Compare";
import SettingsPage from "@/pages/Settings";
import FieldSettings from "@/pages/FieldSettings";
import Profile from "@/pages/Profile";
import VisitForm from "@/pages/VisitForm";
import SearchMap from "@/pages/SearchMap";
import Help from "@/pages/Help";
import ResetPassword from "@/pages/ResetPassword";
import NotFound from "@/pages/NotFound";
import { DEFAULT_QUERY_CONFIG } from "@/lib/queryConfig";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DEFAULT_QUERY_CONFIG.staleTime,
      gcTime: DEFAULT_QUERY_CONFIG.gcTime,
      refetchOnWindowFocus: DEFAULT_QUERY_CONFIG.refetchOnWindowFocus,
      retry: DEFAULT_QUERY_CONFIG.retry,
    },
  },
});

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">טוען...</div>;
  if (!user) return <Navigate to="/welcome" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">טוען...</div>;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner position="top-center" dir="rtl" />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/welcome" element={<PublicRoute><Welcome /></PublicRoute>} />
            <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
            <Route element={<ProtectedRoute><OnboardingGate><AppLayout /></OnboardingGate></ProtectedRoute>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/properties/new" element={<AddProperty />} />
              <Route path="/properties/:id" element={<PropertyDetail />} />
              <Route path="/properties/:id/edit" element={<PropertyEdit />} />
              <Route path="/properties/:id/visit/new" element={<VisitForm />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/map" element={<SearchMap />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/settings/fields" element={<FieldSettings />} />
              <Route path="/help" element={<Help />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

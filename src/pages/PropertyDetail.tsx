import { useParams, useNavigate } from "react-router-dom";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, MapPin, CalendarPlus, Edit, AlertTriangle, BarChart3 } from "lucide-react";
import PropertyOverviewTab from "@/components/property/PropertyOverviewTab";
import PropertyBasicDetailsTab from "@/components/property/PropertyBasicDetailsTab";
import PropertyFinancialsTab from "@/components/property/PropertyFinancialsTab";
import PropertyVisitsTab from "@/components/property/PropertyVisitsTab";
import PropertyQuestionsTab from "@/components/property/PropertyQuestionsTab";
import PropertyRedFlagsTab from "@/components/property/PropertyRedFlagsTab";
import PropertyRatingsTab from "@/components/property/PropertyRatingsTab";
import PropertyDecisionTab from "@/components/property/PropertyDecisionTab";

const statusColors: Record<string, string> = {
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

const budgetBadgeClass = (status: string | null) => {
  if (!status) return "";
  if (status === "במסגרת התקציב") return "text-success border-success/30 bg-success/5";
  if (status === "גבולי") return "text-warning border-warning/30 bg-warning/5";
  return "text-destructive border-destructive/30 bg-destructive/5";
};

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();

  const { data: property, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id!)
        .single();
      return data;
    },
    enabled: !!id && !!workspaceId,
  });

  if (isLoading) return <p className="text-center py-8 text-muted-foreground">טוען...</p>;
  if (!property) return <p className="text-center py-8 text-muted-foreground">הנכס לא נמצא</p>;

  const statusClass = statusColors[property.status] ?? statusColors["חדש"];

  return (
    <div className="animate-slide-up space-y-4 pb-6">
      <button
        onClick={() => navigate("/properties")}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        חזרה לנכסים
      </button>

      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <h1 className="text-lg font-bold text-foreground truncate">{property.title}</h1>
              {property.address && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{property.address}{property.city ? `, ${property.city}` : ""}</span>
                </p>
              )}
              {property.monthly_rent && (
                <p className="text-base font-semibold text-foreground">
                  ₪{Number(property.monthly_rent).toLocaleString()} / חודש
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <Badge variant="outline" className={statusClass}>{property.status}</Badge>
              {property.final_match_score != null && (
                <Badge variant="outline" className="font-bold text-primary border-primary/30 gap-1">
                  <BarChart3 className="w-3 h-3" />
                  {Math.round(property.final_match_score)}
                </Badge>
              )}
              {property.within_budget_status && (
                <Badge variant="outline" className={budgetBadgeClass(property.within_budget_status)}>
                  {property.within_budget_status}
                </Badge>
              )}
            </div>
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {(property.red_flag_count ?? 0) > 0 && (
              <Badge variant="outline" className="text-destructive border-destructive/30 gap-1 text-xs">
                <AlertTriangle className="w-3 h-3" />
                {property.red_flag_count} דגלים
              </Badge>
            )}
            {property.data_completion_percent != null && (
              <Badge variant="outline" className="text-muted-foreground text-xs">
                {Math.round(property.data_completion_percent)}% מידע
              </Badge>
            )}
            {property.next_action && (
              <Badge variant="outline" className="text-xs">
                הבא: {property.next_action}
              </Badge>
            )}
          </div>

          <div className="flex gap-2 mt-3">
            <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${id}/edit`)} className="gap-1">
              <Edit className="w-4 h-4" />
              ערוך
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${id}/visit/new`)} className="gap-1">
              <CalendarPlus className="w-4 h-4" />
              הוסף ביקור
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" dir="rtl">
        <TabsList className="w-full grid grid-cols-4 lg:grid-cols-8">
          <TabsTrigger value="overview">סקירה</TabsTrigger>
          <TabsTrigger value="details">פרטים</TabsTrigger>
          <TabsTrigger value="financials">פיננסי</TabsTrigger>
          <TabsTrigger value="visits">ביקורים</TabsTrigger>
          <TabsTrigger value="questions" className="hidden lg:flex">שאלות</TabsTrigger>
          <TabsTrigger value="flags" className="hidden lg:flex">דגלים</TabsTrigger>
          <TabsTrigger value="ratings" className="hidden lg:flex">דירוג</TabsTrigger>
          <TabsTrigger value="decision" className="hidden lg:flex">החלטה</TabsTrigger>
        </TabsList>
        <TabsList className="w-full grid grid-cols-4 mt-1 lg:hidden">
          <TabsTrigger value="questions">שאלות</TabsTrigger>
          <TabsTrigger value="flags">דגלים</TabsTrigger>
          <TabsTrigger value="ratings">דירוג</TabsTrigger>
          <TabsTrigger value="decision">החלטה</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <PropertyOverviewTab property={property} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="details">
          <PropertyBasicDetailsTab property={property} />
        </TabsContent>
        <TabsContent value="financials">
          <PropertyFinancialsTab property={property} />
        </TabsContent>
        <TabsContent value="visits">
          <PropertyVisitsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="questions">
          <PropertyQuestionsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="flags">
          <PropertyRedFlagsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="ratings">
          <PropertyRatingsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="decision">
          <PropertyDecisionTab property={property} workspaceId={property.workspace_id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PropertyDetail;

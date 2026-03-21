import { useParams, useNavigate } from "react-router-dom";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, MapPin, CalendarPlus, AlertTriangle, HelpCircle } from "lucide-react";
import PropertyOverviewTab from "@/components/property/PropertyOverviewTab";
import PropertyFinancialsTab from "@/components/property/PropertyFinancialsTab";
import PropertyVisitsTab from "@/components/property/PropertyVisitsTab";
import PropertyQuestionsTab from "@/components/property/PropertyQuestionsTab";
import PropertyRedFlagsTab from "@/components/property/PropertyRedFlagsTab";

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
    <div className="animate-slide-up space-y-4">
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
            <div className="space-y-1">
              <h1 className="text-lg font-bold text-foreground">{property.title}</h1>
              {property.address && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {property.address}{property.city ? `, ${property.city}` : ""}
                </p>
              )}
              {property.monthly_rent && (
                <p className="text-base font-semibold text-foreground">
                  ₪{Number(property.monthly_rent).toLocaleString()} / חודש
                </p>
              )}
            </div>
            <Badge variant="outline" className={statusClass}>{property.status}</Badge>
          </div>

          <div className="flex gap-2 mt-3">
            <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${id}/visit/new`)} className="gap-1">
              <CalendarPlus className="w-4 h-4" />
              הוסף ביקור
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" dir="rtl">
        <TabsList className="w-full grid grid-cols-5">
          <TabsTrigger value="overview">סקירה</TabsTrigger>
          <TabsTrigger value="financials">פיננסי</TabsTrigger>
          <TabsTrigger value="visits">ביקורים</TabsTrigger>
          <TabsTrigger value="questions">שאלות</TabsTrigger>
          <TabsTrigger value="flags">דגלים</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <PropertyOverviewTab property={property} />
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
      </Tabs>
    </div>
  );
};

export default PropertyDetail;

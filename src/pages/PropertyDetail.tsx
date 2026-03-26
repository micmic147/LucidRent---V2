import { useParams, useNavigate } from "react-router-dom";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, MapPin, CalendarPlus, Edit, AlertTriangle, BarChart3, Star, Bookmark, Trophy, Download } from "lucide-react";
import WhatsAppTemplateMenu from "@/components/property/WhatsAppTemplateMenu";
import PropertyOverviewTab from "@/components/property/PropertyOverviewTab";
import PropertyBasicDetailsTab from "@/components/property/PropertyBasicDetailsTab";
import PropertyFinancialsTab from "@/components/property/PropertyFinancialsTab";
import PropertyVisitsTab from "@/components/property/PropertyVisitsTab";
import PropertyQuestionsTab from "@/components/property/PropertyQuestionsTab";
import PropertyRedFlagsTab from "@/components/property/PropertyRedFlagsTab";
import PropertyRatingsTab from "@/components/property/PropertyRatingsTab";
import PropertyDecisionTab from "@/components/property/PropertyDecisionTab";
import PropertyMediaGallery from "@/components/property/PropertyMediaGallery";
import PropertyTimelineTab from "@/components/property/PropertyTimelineTab";
import PropertyFollowUpsTab from "@/components/property/PropertyFollowUpsTab";
import PropertyBeforeSigningTab from "@/components/property/PropertyBeforeSigningTab";
import PropertyCompletenessCard from "@/components/property/PropertyCompletenessCard";
import CustomFieldsDisplay from "@/components/property/CustomFieldsDisplay";
import { statusColors, budgetBadgeClass, budgetLabel } from "@/lib/constants";
import { logPropertyEvent } from "@/lib/activityLog";
import { computeDetailedCompleteness } from "@/lib/scoring";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { workspaceKeys } from "@/lib/queryKeys";
import { WORKSPACE_DATA_CACHE, SUBRESOURCE_CACHE } from "@/lib/queryConfig";
import { invalidateProperty } from "@/lib/cacheInvalidation";

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspaceContext();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: property, isLoading } = useQuery({
    queryKey: workspaceKeys.property(workspaceId, id!),
    queryFn: async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id!)
        .single();
      return data;
    },
    enabled: !!id && !!workspaceId,
    ...WORKSPACE_DATA_CACHE,
  });

  const { data: visitCount } = useQuery({
    queryKey: workspaceKeys.visitCount(workspaceId, id!),
    queryFn: async () => {
      const { count } = await supabase.from("visits").select("id", { count: "exact", head: true }).eq("property_id", id!);
      return count ?? 0;
    },
    enabled: !!id,
    ...SUBRESOURCE_CACHE,
  });

  const { data: primaryContact } = useQuery({
    queryKey: workspaceKeys.primaryContact(workspaceId, id!),
    queryFn: async () => {
      const { data } = await supabase
        .from("property_contacts")
        .select("contact_id, contacts(phone, full_name)")
        .eq("property_id", id!)
        .eq("is_primary", true)
        .limit(1)
        .single();
      if (!data) return null;
      const c = data.contacts as any;
      return { phone: c?.phone, name: c?.full_name };
    },
    enabled: !!id,
    ...SUBRESOURCE_CACHE,
  });

  const { data: questionStats } = useQuery({
    queryKey: workspaceKeys.questionStats(workspaceId, id!),
    queryFn: async () => {
      const { data } = await supabase.from("property_questions").select("answered").eq("property_id", id!);
      const total = data?.length ?? 0;
      const answered = data?.filter(q => q.answered).length ?? 0;
      return { total, answered };
    },
    enabled: !!id,
    ...SUBRESOURCE_CACHE,
  });

  const togglePriority = async (field: "is_favorite" | "is_shortlisted" | "is_top_candidate") => {
    if (!property || !id) return;
    const current = (property as any)[field] ?? false;
    const newVal = !current;
    await supabase.from("properties").update({ [field]: newVal } as any).eq("id", id);

    const labels: Record<string, [string, string]> = {
      is_favorite: ["הדירה סומנה כמועדפת", "הדירה הוסרה מהמועדפות"],
      is_shortlisted: ["הדירה נוספה לרשימת המועמדים", "הדירה הוסרה מרשימת המועמדים"],
      is_top_candidate: ["הדירה סומנה כמועמדת מובילה", "הדירה הוסרה ממועמדות מובילות"],
    };
    const eventTypes: Record<string, string> = {
      is_favorite: "property_favorited",
      is_shortlisted: "property_shortlisted",
      is_top_candidate: "property_top_candidate_marked",
    };

    const msg = newVal ? labels[field][0] : labels[field][1];
    await logPropertyEvent(property.workspace_id, id, eventTypes[field], msg, null, user?.id);
    toast.success(msg);
    queryClient.invalidateQueries({ queryKey: ["property", id] });
    queryClient.invalidateQueries({ queryKey: ["properties"] });
    queryClient.invalidateQueries({ queryKey: ["property-timeline", id] });
  };

  if (isLoading) return <p className="text-center py-8 text-muted-foreground">טוען...</p>;
  if (!property) return <p className="text-center py-8 text-muted-foreground">הנכס לא נמצא</p>;

  const statusClass = statusColors[property.status] ?? statusColors["חדש"];
  const isFav = (property as any).is_favorite ?? false;
  const isShort = (property as any).is_shortlisted ?? false;
  const isTop = (property as any).is_top_candidate ?? false;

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

          {/* Priority toggles */}
          <div className="flex items-center gap-1.5 mt-3">
            <Button
              size="icon" variant="ghost"
              className={`h-8 w-8 ${isFav ? "text-yellow-500" : "text-muted-foreground"}`}
              onClick={() => togglePriority("is_favorite")}
              title="מועדפת"
            >
              <Star className="w-4 h-4" fill={isFav ? "currentColor" : "none"} />
            </Button>
            <Button
              size="icon" variant="ghost"
              className={`h-8 w-8 ${isShort ? "text-blue-500" : "text-muted-foreground"}`}
              onClick={() => togglePriority("is_shortlisted")}
              title="ברשימת מועמדים"
            >
              <Bookmark className="w-4 h-4" fill={isShort ? "currentColor" : "none"} />
            </Button>
            <Button
              size="icon" variant="ghost"
              className={`h-8 w-8 ${isTop ? "text-amber-600" : "text-muted-foreground"}`}
              onClick={() => togglePriority("is_top_candidate")}
              title="מועמדת מובילה"
            >
              <Trophy className="w-4 h-4" fill={isTop ? "currentColor" : "none"} />
            </Button>
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {isFav && <Badge variant="outline" className="text-yellow-600 border-yellow-500/30 text-xs">⭐ מועדפת</Badge>}
            {isShort && <Badge variant="outline" className="text-blue-500 border-blue-500/30 text-xs">📋 ברשימה</Badge>}
            {isTop && <Badge variant="outline" className="text-amber-600 border-amber-600/30 text-xs">🏆 מובילה</Badge>}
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

          <div className="flex gap-2 mt-3 items-center">
            <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${id}/edit`)} className="gap-1">
              <Edit className="w-4 h-4" />
              ערוך
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${id}/visit/new`)} className="gap-1">
              <CalendarPlus className="w-4 h-4" />
              הוסף ביקור
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              const p = property;
              const rows = [{
                "שם": p.title, "כתובת": p.address || "", "עיר": p.city || "", "סטטוס": p.status,
                "שכירות חודשית": p.monthly_rent ? Number(p.monthly_rent) : "", "חדרים": p.rooms ? Number(p.rooms) : "",
                'שטח (מ"ר)': p.size_sqm ? Number(p.size_sqm) : "", "קומה": p.floor ?? "",
                "ציון התאמה": p.final_match_score ? Math.round(Number(p.final_match_score)) : "",
                "תקציב": budgetLabel(p.within_budget_status) || "", "הערות": p.summary_notes || p.notes || "",
              }];
              const ws = XLSX.utils.json_to_sheet(rows);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, "נכס");
              XLSX.writeFile(wb, `${p.title || "property"}.xlsx`);
              toast.success("הקובץ יורד...");
            }} className="gap-1">
              <Download className="w-4 h-4" />
              ייצוא
            </Button>
            {primaryContact?.phone && (
              <WhatsAppTemplateMenu
                phone={primaryContact.phone}
                contactName={primaryContact.name}
                propertyAddress={property.address ? `${property.address}${property.city ? `, ${property.city}` : ""}` : undefined}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" dir="rtl">
        <TabsList className="w-full grid grid-cols-6 lg:grid-cols-12">
          <TabsTrigger value="overview">סקירה</TabsTrigger>
          <TabsTrigger value="details">פרטים</TabsTrigger>
          <TabsTrigger value="financials">פיננסי</TabsTrigger>
          <TabsTrigger value="media">תמונות</TabsTrigger>
          <TabsTrigger value="visits">ביקורים</TabsTrigger>
          <TabsTrigger value="signing">לפני חתימה</TabsTrigger>
          <TabsTrigger value="timeline" className="hidden lg:flex">ציר זמן</TabsTrigger>
          <TabsTrigger value="followups" className="hidden lg:flex">מעקבים</TabsTrigger>
          <TabsTrigger value="questions" className="hidden lg:flex">שאלות</TabsTrigger>
          <TabsTrigger value="flags" className="hidden lg:flex">דגלים</TabsTrigger>
          <TabsTrigger value="ratings" className="hidden lg:flex">דירוג</TabsTrigger>
          <TabsTrigger value="decision" className="hidden lg:flex">החלטה</TabsTrigger>
        </TabsList>
        <TabsList className="w-full grid grid-cols-3 mt-1 lg:hidden">
          <TabsTrigger value="timeline">ציר זמן</TabsTrigger>
          <TabsTrigger value="followups">מעקבים</TabsTrigger>
          <TabsTrigger value="questions">שאלות</TabsTrigger>
        </TabsList>
        <TabsList className="w-full grid grid-cols-3 mt-1 lg:hidden">
          <TabsTrigger value="flags">דגלים</TabsTrigger>
          <TabsTrigger value="ratings">דירוג</TabsTrigger>
          <TabsTrigger value="decision">החלטה</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <div className="space-y-4">
            <PropertyCompletenessCard
              completeness={computeDetailedCompleteness(property, visitCount ?? 0, questionStats?.answered ?? 0, questionStats?.total ?? 0)}
            />
            <PropertyOverviewTab property={property} workspaceId={property.workspace_id} />
          </div>
        </TabsContent>
        <TabsContent value="details">
          <PropertyBasicDetailsTab property={property} />
          <CustomFieldsDisplay propertyId={property.id} />
        </TabsContent>
        <TabsContent value="financials">
          <PropertyFinancialsTab property={property} />
        </TabsContent>
        <TabsContent value="media">
          <PropertyMediaGallery propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="visits">
          <PropertyVisitsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="signing">
          <PropertyBeforeSigningTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="timeline">
          <PropertyTimelineTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="followups">
          <PropertyFollowUpsTab propertyId={property.id} workspaceId={property.workspace_id} />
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

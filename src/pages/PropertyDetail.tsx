import { useParams, useNavigate } from "react-router-dom";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, MapPin, CalendarPlus, Edit, AlertTriangle, BarChart3, Star, Bookmark, Trophy } from "lucide-react";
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
import { statusColors, budgetBadgeClass } from "@/lib/constants";
import { logPropertyEvent } from "@/lib/activityLog";
import { computeDetailedCompleteness } from "@/lib/scoring";
import { toast } from "sonner";

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspaceContext();
  const { user } = useAuth();
  const queryClient = useQueryClient();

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

  const { data: visitCount } = useQuery({
    queryKey: ["visit-count", id],
    queryFn: async () => {
      const { count } = await supabase.from("visits").select("id", { count: "exact", head: true }).eq("property_id", id!);
      return count ?? 0;
    },
    enabled: !!id,
  });

  const { data: primaryContact } = useQuery({
    queryKey: ["primary-contact", id],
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
  });

  const { data: questionStats } = useQuery({
    queryKey: ["question-stats", id],
    queryFn: async () => {
      const { data } = await supabase.from("property_questions").select("answered").eq("property_id", id!);
      const total = data?.length ?? 0;
      const answered = data?.filter(q => q.answered).length ?? 0;
      return { total, answered };
    },
    enabled: !!id,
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

  if (isLoading) return (
    <div className="space-y-4 pb-6">
      <Skeleton className="h-5 w-28" />
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-2 flex-1 min-w-0">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-5 w-1/3" />
            </div>
            <div className="space-y-1.5 shrink-0">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-16" />
            </div>
          </div>
          <div className="flex gap-1.5">
            <Skeleton className="h-10 w-10 rounded-md" />
            <Skeleton className="h-10 w-10 rounded-md" />
            <Skeleton className="h-10 w-10 rounded-md" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-28" />
          </div>
        </CardContent>
      </Card>
      <Skeleton className="h-10 w-full rounded-lg" />
      <Card><CardContent className="p-4"><Skeleton className="h-40 w-full" /></CardContent></Card>
    </div>
  );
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
              <h1 className="text-xl font-bold text-foreground truncate leading-tight">{property.title}</h1>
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

          {/* Priority toggles — minimum 44px touch target */}
          <div className="flex items-center gap-1 mt-3">
            <Button
              size="icon" variant="ghost"
              className={`h-11 w-11 rounded-lg transition-all duration-150 ${isFav ? "text-yellow-500 bg-yellow-50 hover:bg-yellow-100" : "text-muted-foreground hover:text-yellow-500"}`}
              onClick={() => togglePriority("is_favorite")}
              title="מועדפת"
              aria-label="סמן כמועדפת"
            >
              <Star className="w-5 h-5" fill={isFav ? "currentColor" : "none"} />
            </Button>
            <Button
              size="icon" variant="ghost"
              className={`h-11 w-11 rounded-lg transition-all duration-150 ${isShort ? "text-blue-500 bg-blue-50 hover:bg-blue-100" : "text-muted-foreground hover:text-blue-500"}`}
              onClick={() => togglePriority("is_shortlisted")}
              title="ברשימת מועמדים"
              aria-label="הוסף לרשימת מועמדים"
            >
              <Bookmark className="w-5 h-5" fill={isShort ? "currentColor" : "none"} />
            </Button>
            <Button
              size="icon" variant="ghost"
              className={`h-11 w-11 rounded-lg transition-all duration-150 ${isTop ? "text-amber-600 bg-amber-50 hover:bg-amber-100" : "text-muted-foreground hover:text-amber-600"}`}
              onClick={() => togglePriority("is_top_candidate")}
              title="מועמדת מובילה"
              aria-label="סמן כמועמדת מובילה"
            >
              <Trophy className="w-5 h-5" fill={isTop ? "currentColor" : "none"} />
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
        {/* Single scrollable tab bar — works on any screen size */}
        <div className="relative">
          <TabsList className="w-full flex justify-start overflow-x-auto scrollbar-hide h-auto p-1 gap-0.5 bg-muted rounded-xl">
            <TabsTrigger value="overview"   className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">סקירה</TabsTrigger>
            <TabsTrigger value="details"    className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">פרטים</TabsTrigger>
            <TabsTrigger value="financials" className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">פיננסי</TabsTrigger>
            <TabsTrigger value="media"      className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">תמונות</TabsTrigger>
            <TabsTrigger value="visits"     className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">ביקורים</TabsTrigger>
            <TabsTrigger value="signing"    className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">לפני חתימה</TabsTrigger>
            <TabsTrigger value="timeline"   className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">ציר זמן</TabsTrigger>
            <TabsTrigger value="followups"  className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">מעקבים</TabsTrigger>
            <TabsTrigger value="questions"  className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">שאלות</TabsTrigger>
            <TabsTrigger value="flags"      className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">דגלים</TabsTrigger>
            <TabsTrigger value="ratings"    className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">דירוג</TabsTrigger>
            <TabsTrigger value="decision"   className="shrink-0 text-xs sm:text-sm px-3 py-2 rounded-lg">החלטה</TabsTrigger>
          </TabsList>
          {/* Gradient fade on left edge to hint scrollability */}
          <div className="pointer-events-none absolute top-0 left-0 h-full w-8 bg-gradient-to-r from-muted to-transparent rounded-xl" />
        </div>
        <TabsContent value="overview" className="tab-content-enter">
          <div className="space-y-4">
            <PropertyCompletenessCard
              completeness={computeDetailedCompleteness(property, visitCount ?? 0, questionStats?.answered ?? 0, questionStats?.total ?? 0)}
            />
            <PropertyOverviewTab property={property} workspaceId={property.workspace_id} />
          </div>
        </TabsContent>
        <TabsContent value="details" className="tab-content-enter">
          <PropertyBasicDetailsTab property={property} />
          <CustomFieldsDisplay propertyId={property.id} />
        </TabsContent>
        <TabsContent value="financials" className="tab-content-enter">
          <PropertyFinancialsTab property={property} />
        </TabsContent>
        <TabsContent value="media" className="tab-content-enter">
          <PropertyMediaGallery propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="visits" className="tab-content-enter">
          <PropertyVisitsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="signing" className="tab-content-enter">
          <PropertyBeforeSigningTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="timeline" className="tab-content-enter">
          <PropertyTimelineTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="followups" className="tab-content-enter">
          <PropertyFollowUpsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="questions" className="tab-content-enter">
          <PropertyQuestionsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="flags" className="tab-content-enter">
          <PropertyRedFlagsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="ratings" className="tab-content-enter">
          <PropertyRatingsTab propertyId={property.id} workspaceId={property.workspace_id} />
        </TabsContent>
        <TabsContent value="decision" className="tab-content-enter">
          <PropertyDecisionTab property={property} workspaceId={property.workspace_id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PropertyDetail;

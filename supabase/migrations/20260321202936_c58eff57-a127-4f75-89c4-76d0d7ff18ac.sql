
-- All triggers use IF NOT EXISTS pattern via DROP + CREATE

-- Properties
DROP TRIGGER IF EXISTS on_property_created ON public.properties;
CREATE TRIGGER on_property_created
  AFTER INSERT ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_create_property_questions();

-- Visits
DROP TRIGGER IF EXISTS on_visit_created ON public.visits;
CREATE TRIGGER on_visit_created
  AFTER INSERT ON public.visits
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_visit_insert();

-- updated_at triggers
DROP TRIGGER IF EXISTS update_properties_updated_at ON public.properties;
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON public.properties FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_contacts_updated_at ON public.contacts;
CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_visits_updated_at ON public.visits;
CREATE TRIGGER update_visits_updated_at BEFORE UPDATE ON public.visits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_workspace_members_updated_at ON public.workspace_members;
CREATE TRIGGER update_workspace_members_updated_at BEFORE UPDATE ON public.workspace_members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_workspace_preferences_updated_at ON public.workspace_preferences;
CREATE TRIGGER update_workspace_preferences_updated_at BEFORE UPDATE ON public.workspace_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_workspaces_updated_at ON public.workspaces;
CREATE TRIGGER update_workspaces_updated_at BEFORE UPDATE ON public.workspaces FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_property_questions_updated_at ON public.property_questions;
CREATE TRIGGER update_property_questions_updated_at BEFORE UPDATE ON public.property_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_property_red_flags_updated_at ON public.property_red_flags;
CREATE TRIGGER update_property_red_flags_updated_at BEFORE UPDATE ON public.property_red_flags FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_property_contacts_updated_at ON public.property_contacts;
CREATE TRIGGER update_property_contacts_updated_at BEFORE UPDATE ON public.property_contacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

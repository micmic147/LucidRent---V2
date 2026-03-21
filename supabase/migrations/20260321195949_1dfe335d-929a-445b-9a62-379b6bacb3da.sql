
-- The auth trigger already exists, so only create the remaining triggers
-- Using IF NOT EXISTS pattern via DROP IF EXISTS + CREATE

DROP TRIGGER IF EXISTS on_property_created ON public.properties;
CREATE TRIGGER on_property_created
  AFTER INSERT ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_create_property_questions();

DROP TRIGGER IF EXISTS on_visit_created ON public.visits;
CREATE TRIGGER on_visit_created
  AFTER INSERT ON public.visits
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_visit_insert();

DROP TRIGGER IF EXISTS update_updated_at ON public.properties;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.properties FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.contacts;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.visits;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.visits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.property_questions;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.property_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.property_red_flags;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.property_red_flags FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.workspace_preferences;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.workspace_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.workspace_members;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.workspace_members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.profiles;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.user_property_ratings;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.user_property_ratings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_updated_at ON public.workspaces;
CREATE TRIGGER update_updated_at BEFORE UPDATE ON public.workspaces FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

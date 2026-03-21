
-- ============================================================
-- PART 1: Create tables first (no RLS depending on workspace_members yet)
-- ============================================================

-- 1) workspace_members table
CREATE TABLE public.workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'owner',
  invitation_status text NOT NULL DEFAULT 'accepted',
  joined_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, user_id)
);
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own memberships" ON public.workspace_members
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Workspace owners can insert members" ON public.workspace_members
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = workspace_members.workspace_id
        AND wm.user_id = auth.uid() AND wm.role = 'owner'
    )
  );

CREATE POLICY "Workspace owners can update members" ON public.workspace_members
  FOR UPDATE TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = workspace_members.workspace_id
        AND wm.user_id = auth.uid() AND wm.role = 'owner'
    )
  );

CREATE POLICY "Workspace owners can delete members" ON public.workspace_members
  FOR DELETE TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = workspace_members.workspace_id
        AND wm.user_id = auth.uid() AND wm.role = 'owner'
    )
  );

CREATE TRIGGER update_workspace_members_updated_at
  BEFORE UPDATE ON public.workspace_members
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Backfill from profiles
INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
SELECT workspace_id, user_id, 'owner', 'accepted', created_at
FROM public.profiles WHERE workspace_id IS NOT NULL
ON CONFLICT (workspace_id, user_id) DO NOTHING;

-- 2) Now create is_workspace_member function
CREATE OR REPLACE FUNCTION public.is_workspace_member(_workspace_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = _workspace_id
      AND user_id = _user_id
      AND invitation_status = 'accepted'
  )
$$;

-- 3) Expand workspaces
ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS owner_user_id uuid REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS city_focus text,
  ADD COLUMN IF NOT EXISTS area_focus text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS is_archived boolean NOT NULL DEFAULT false;

-- 4) workspace_preferences
CREATE TABLE public.workspace_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL UNIQUE REFERENCES public.workspaces(id) ON DELETE CASCADE,
  max_budget numeric, borderline_budget numeric, minimum_size_sqm numeric, minimum_bedrooms integer,
  mamad_required boolean NOT NULL DEFAULT false, parking_required boolean NOT NULL DEFAULT false,
  elevator_required boolean NOT NULL DEFAULT false, bathtub_preferred boolean NOT NULL DEFAULT false,
  winter_readiness_important boolean NOT NULL DEFAULT false,
  weight_price integer NOT NULL DEFAULT 5, weight_location integer NOT NULL DEFAULT 5,
  weight_size_layout integer NOT NULL DEFAULT 5, weight_safety integer NOT NULL DEFAULT 5,
  weight_quiet integer NOT NULL DEFAULT 5, weight_light integer NOT NULL DEFAULT 5,
  weight_winter integer NOT NULL DEFAULT 3, weight_family integer NOT NULL DEFAULT 3,
  preferred_cities text[], preferred_neighborhoods text[], deal_breakers_notes text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.workspace_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view workspace preferences" ON public.workspace_preferences
  FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can insert workspace preferences" ON public.workspace_preferences
  FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can update workspace preferences" ON public.workspace_preferences
  FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE TRIGGER update_workspace_preferences_updated_at
  BEFORE UPDATE ON public.workspace_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5) Expand properties
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS created_by_user_id uuid REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS primary_contact_id uuid,
  ADD COLUMN IF NOT EXISTS decision text, ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS source_url text, ADD COLUMN IF NOT EXISTS date_added date DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS last_activity_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS city text, ADD COLUMN IF NOT EXISTS neighborhood text,
  ADD COLUMN IF NOT EXISTS floor integer, ADD COLUMN IF NOT EXISTS total_floors_in_building integer,
  ADD COLUMN IF NOT EXISTS rooms numeric, ADD COLUMN IF NOT EXISTS bedrooms integer,
  ADD COLUMN IF NOT EXISTS bathrooms integer, ADD COLUMN IF NOT EXISTS size_sqm numeric,
  ADD COLUMN IF NOT EXISTS balcony_sqm numeric, ADD COLUMN IF NOT EXISTS entry_date date,
  ADD COLUMN IF NOT EXISTS furnished_level text, ADD COLUMN IF NOT EXISTS has_mamad boolean,
  ADD COLUMN IF NOT EXISTS has_elevator boolean, ADD COLUMN IF NOT EXISTS has_parking boolean,
  ADD COLUMN IF NOT EXISTS parking_type text, ADD COLUMN IF NOT EXISTS has_storage boolean,
  ADD COLUMN IF NOT EXISTS has_bars boolean, ADD COLUMN IF NOT EXISTS has_bathtub boolean,
  ADD COLUMN IF NOT EXISTS has_ac boolean, ADD COLUMN IF NOT EXISTS ac_count integer,
  ADD COLUMN IF NOT EXISTS has_heating boolean, ADD COLUMN IF NOT EXISTS heating_type text,
  ADD COLUMN IF NOT EXISTS double_glazed_windows boolean, ADD COLUMN IF NOT EXISTS insulation_quality text,
  ADD COLUMN IF NOT EXISTS boiler_type text, ADD COLUMN IF NOT EXISTS hot_water_speed_rating integer,
  ADD COLUMN IF NOT EXISTS natural_light_rating integer, ADD COLUMN IF NOT EXISTS privacy_rating integer,
  ADD COLUMN IF NOT EXISTS quiet_rating integer, ADD COLUMN IF NOT EXISTS ventilation_rating integer,
  ADD COLUMN IF NOT EXISTS overall_condition_rating integer, ADD COLUMN IF NOT EXISTS building_condition_rating integer,
  ADD COLUMN IF NOT EXISTS steps_to_entrance integer, ADD COLUMN IF NOT EXISTS safe_balcony boolean,
  ADD COLUMN IF NOT EXISTS park_nearby boolean, ADD COLUMN IF NOT EXISTS schools_nearby boolean,
  ADD COLUMN IF NOT EXISTS family_fit_notes text, ADD COLUMN IF NOT EXISTS public_transport_rating integer,
  ADD COLUMN IF NOT EXISTS parking_availability_area text, ADD COLUMN IF NOT EXISTS near_main_road boolean,
  ADD COLUMN IF NOT EXISTS noise_from_street integer, ADD COLUMN IF NOT EXISTS daily_convenience_rating integer,
  ADD COLUMN IF NOT EXISTS monthly_rent numeric, ADD COLUMN IF NOT EXISTS vaad_bayit numeric,
  ADD COLUMN IF NOT EXISTS arnona_bimonthly numeric, ADD COLUMN IF NOT EXISTS electricity_estimate numeric,
  ADD COLUMN IF NOT EXISTS water_gas_estimate numeric, ADD COLUMN IF NOT EXISTS parking_cost numeric,
  ADD COLUMN IF NOT EXISTS move_in_costs_notes text, ADD COLUMN IF NOT EXISTS contract_duration_months integer,
  ADD COLUMN IF NOT EXISTS has_extension_option boolean, ADD COLUMN IF NOT EXISTS early_exit_possible boolean,
  ADD COLUMN IF NOT EXISTS guarantee_type text, ADD COLUMN IF NOT EXISTS guarantee_amount numeric,
  ADD COLUMN IF NOT EXISTS routine_repairs_responsibility text, ADD COLUMN IF NOT EXISTS handover_protocol_expected boolean,
  ADD COLUMN IF NOT EXISTS contract_flexibility_rating integer,
  ADD COLUMN IF NOT EXISTS true_monthly_cost numeric, ADD COLUMN IF NOT EXISTS cost_per_sqm numeric,
  ADD COLUMN IF NOT EXISTS within_budget_status text, ADD COLUMN IF NOT EXISTS winter_score numeric,
  ADD COLUMN IF NOT EXISTS family_score numeric, ADD COLUMN IF NOT EXISTS risk_score numeric,
  ADD COLUMN IF NOT EXISTS final_match_score numeric, ADD COLUMN IF NOT EXISTS red_flag_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS unanswered_questions_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS data_completion_percent integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS next_action text, ADD COLUMN IF NOT EXISTS next_action_due_date date,
  ADD COLUMN IF NOT EXISTS summary_notes text;

UPDATE public.properties SET monthly_rent = asking_rent WHERE monthly_rent IS NULL AND asking_rent IS NOT NULL;

-- 6) contacts
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  full_name text NOT NULL, phone text, email text, contact_role text, agency_name text,
  is_broker boolean NOT NULL DEFAULT false, response_speed_rating integer, transparency_rating integer,
  general_notes text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view contacts" ON public.contacts FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can insert contacts" ON public.contacts FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can update contacts" ON public.contacts FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can delete contacts" ON public.contacts FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.properties ADD CONSTRAINT properties_primary_contact_fkey FOREIGN KEY (primary_contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;

-- 7) property_contacts
CREATE TABLE public.property_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  contact_type text, is_primary boolean NOT NULL DEFAULT false, notes text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(property_id, contact_id)
);
ALTER TABLE public.property_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view property_contacts" ON public.property_contacts FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_contacts.property_id AND public.is_workspace_member(p.workspace_id, auth.uid())));
CREATE POLICY "Members can insert property_contacts" ON public.property_contacts FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_contacts.property_id AND public.is_workspace_member(p.workspace_id, auth.uid())));
CREATE POLICY "Members can update property_contacts" ON public.property_contacts FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_contacts.property_id AND public.is_workspace_member(p.workspace_id, auth.uid())));
CREATE POLICY "Members can delete property_contacts" ON public.property_contacts FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_contacts.property_id AND public.is_workspace_member(p.workspace_id, auth.uid())));

-- 8) visits
CREATE TABLE public.visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  visited_by_user_id uuid REFERENCES auth.users(id),
  visit_date date NOT NULL DEFAULT CURRENT_DATE, visit_time time,
  visit_type text DEFAULT 'first', overall_impression integer, visit_notes text,
  checked_water_pressure boolean DEFAULT false, water_pressure_result text,
  checked_toilet_flush boolean DEFAULT false, checked_hot_water boolean DEFAULT false,
  seconds_until_hot_water integer, checked_ac_units boolean DEFAULT false, ac_result text,
  checked_windows boolean DEFAULT false, windows_result text,
  checked_cell_reception boolean DEFAULT false, cell_reception_result text,
  checked_noise_standing boolean DEFAULT false, noise_result text,
  checked_moisture boolean DEFAULT false, moisture_found boolean DEFAULT false, moisture_notes text,
  checked_mamad boolean DEFAULT false, mamad_result text,
  checked_smoke_detector boolean DEFAULT false, photos_taken boolean DEFAULT false,
  draft_contract_requested boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view visits" ON public.visits FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can insert visits" ON public.visits FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can update visits" ON public.visits FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can delete visits" ON public.visits FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE TRIGGER update_visits_updated_at BEFORE UPDATE ON public.visits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 9) question_templates
CREATE TABLE public.question_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stage text NOT NULL, category text, question_text_he text NOT NULL, helper_tip_he text,
  order_index integer NOT NULL DEFAULT 0, is_required boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true, applies_to_all boolean NOT NULL DEFAULT true, condition_rule text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.question_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view question_templates" ON public.question_templates FOR SELECT TO authenticated USING (true);

-- 10) property_questions
CREATE TABLE public.property_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  template_id uuid REFERENCES public.question_templates(id),
  stage text NOT NULL, category text, question_text_he text NOT NULL,
  asked boolean NOT NULL DEFAULT false, asked_at timestamptz,
  answered boolean NOT NULL DEFAULT false, answer_text text,
  answered_by_user_id uuid REFERENCES auth.users(id),
  needs_follow_up boolean NOT NULL DEFAULT false, follow_up_note text,
  is_clarified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.property_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view property_questions" ON public.property_questions FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can insert property_questions" ON public.property_questions FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can update property_questions" ON public.property_questions FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can delete property_questions" ON public.property_questions FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE TRIGGER update_property_questions_updated_at BEFORE UPDATE ON public.property_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 11) red_flag_templates
CREATE TABLE public.red_flag_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE, label_he text NOT NULL, description_he text,
  default_severity text NOT NULL DEFAULT 'medium', category text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.red_flag_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view red_flag_templates" ON public.red_flag_templates FOR SELECT TO authenticated USING (true);

-- 12) property_red_flags
CREATE TABLE public.property_red_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  template_id uuid REFERENCES public.red_flag_templates(id),
  detected_by_user_id uuid REFERENCES auth.users(id), source text,
  severity text NOT NULL DEFAULT 'medium', title_he text NOT NULL, description_he text,
  is_resolved boolean NOT NULL DEFAULT false, resolved_note text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.property_red_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view property_red_flags" ON public.property_red_flags FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can insert property_red_flags" ON public.property_red_flags FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can update property_red_flags" ON public.property_red_flags FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can delete property_red_flags" ON public.property_red_flags FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE TRIGGER update_property_red_flags_updated_at BEFORE UPDATE ON public.property_red_flags FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 13) user_property_ratings
CREATE TABLE public.user_property_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gut_feeling_score integer, daily_life_fit_score integer,
  family_fit_personal_score integer, winter_fit_personal_score integer,
  would_sign_today boolean, personal_notes text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(property_id, user_id)
);
ALTER TABLE public.user_property_ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view ratings" ON public.user_property_ratings FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Users can insert own ratings" ON public.user_property_ratings FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Users can update own ratings" ON public.user_property_ratings FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can delete own ratings" ON public.user_property_ratings FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE TRIGGER update_user_property_ratings_updated_at BEFORE UPDATE ON public.user_property_ratings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Update RLS policies to use workspace_members
-- ============================================================
DROP POLICY IF EXISTS "Users can view own workspace" ON public.workspaces;
DROP POLICY IF EXISTS "Users can update own workspace" ON public.workspaces;

CREATE POLICY "Members can view workspace" ON public.workspaces FOR SELECT TO authenticated USING (public.is_workspace_member(id, auth.uid()));
CREATE POLICY "Members can update workspace" ON public.workspaces FOR UPDATE TO authenticated USING (public.is_workspace_member(id, auth.uid()));
CREATE POLICY "Authenticated can insert workspaces" ON public.workspaces FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Workspace members can view properties" ON public.properties;
DROP POLICY IF EXISTS "Workspace members can insert properties" ON public.properties;
DROP POLICY IF EXISTS "Workspace members can update properties" ON public.properties;
DROP POLICY IF EXISTS "Workspace members can delete properties" ON public.properties;

CREATE POLICY "Members can view properties" ON public.properties FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can insert properties" ON public.properties FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can update properties" ON public.properties FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "Members can delete properties" ON public.properties FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id, auth.uid()));

-- ============================================================
-- Update handle_new_user
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_workspace_id UUID;
BEGIN
  INSERT INTO public.workspaces (name, owner_user_id)
  VALUES ('החיפוש של ' || COALESCE(NEW.raw_user_meta_data->>'display_name', 'משתמש חדש'), NEW.id)
  RETURNING id INTO new_workspace_id;

  INSERT INTO public.profiles (user_id, workspace_id, display_name)
  VALUES (NEW.id, new_workspace_id, COALESCE(NEW.raw_user_meta_data->>'display_name', ''));

  INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
  VALUES (new_workspace_id, NEW.id, 'owner', 'accepted', now());

  INSERT INTO public.workspace_preferences (workspace_id) VALUES (new_workspace_id);

  RETURN NEW;
END;
$$;

-- ============================================================
-- Triggers
-- ============================================================
CREATE OR REPLACE FUNCTION public.auto_create_property_questions()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.property_questions (workspace_id, property_id, template_id, stage, category, question_text_he)
  SELECT NEW.workspace_id, NEW.id, qt.id, qt.stage, qt.category, qt.question_text_he
  FROM public.question_templates qt WHERE qt.is_active = true AND qt.applies_to_all = true;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_auto_create_property_questions
  AFTER INSERT ON public.properties FOR EACH ROW EXECUTE FUNCTION public.auto_create_property_questions();

CREATE OR REPLACE FUNCTION public.handle_visit_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.properties SET last_activity_at = now() WHERE id = NEW.property_id;
  IF NEW.moisture_found = true THEN
    INSERT INTO public.property_red_flags (workspace_id, property_id, detected_by_user_id, source, severity, title_he, description_he)
    VALUES (NEW.workspace_id, NEW.property_id, NEW.visited_by_user_id, 'visit_auto', 'high',
      'זוהתה רטיבות בביקור', COALESCE(NEW.moisture_notes, 'נמצאו סימני רטיבות בביקור בדירה'));
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_handle_visit_insert
  AFTER INSERT ON public.visits FOR EACH ROW EXECUTE FUNCTION public.handle_visit_insert();

-- ============================================================
-- SEED question_templates
-- ============================================================
INSERT INTO public.question_templates (stage, category, question_text_he, helper_tip_he, order_index, is_required) VALUES
('phone', 'general', 'מה סיבת העזיבה של הדייר הנוכחי?', 'תשובות מתחמקות עלולות להצביע על בעיות', 1, true),
('phone', 'general', 'כמה זמן הדירה פנויה / מתי תתפנה?', 'דירה ריקה זמן רב עשויה להעיד על בעיה', 2, false),
('phone', 'financial', 'מה גובה הארנונה הדו-חודשית?', 'חשוב לחשב עלות חודשית אמיתית', 3, true),
('phone', 'financial', 'מה גובה ועד הבית?', 'כולל תחזוקה, ניקיון, גינה', 4, true),
('phone', 'financial', 'האם יש חניה? מה העלות?', 'חניה בתל אביב יכולה לעלות 300-800 ש"ח', 5, false),
('phone', 'contract', 'מה משך החוזה המבוקש?', 'ודא שמתאים לתוכניות שלך', 6, true),
('phone', 'contract', 'האם יש אופציה להארכה?', 'חשוב ליציבות לטווח ארוך', 7, true),
('phone', 'contract', 'מה סוג הערבות הנדרשת?', 'שטר חוב, ערבות בנקאית, צ׳ק פיקדון', 8, true),
('phone', 'property', 'האם יש ממ"ד?', 'חובה חוקית בבניינים מ-1992', 9, true),
('phone', 'property', 'באיזו קומה הדירה? יש מעלית?', 'חשוב למשפחות ולנגישות', 10, false),
('visit', 'condition', 'מה מצב הצנרת ולחץ המים?', 'בדוק כל ברז ושירותים', 11, true),
('visit', 'condition', 'האם יש סימני רטיבות או עובש?', 'בדוק פינות, תקרות, מאחורי ארונות', 12, true),
('visit', 'condition', 'מה מצב החלונות ובידוד הרעש?', 'חלונות כפולים חוסכים חימום ורעש', 13, true),
('visit', 'condition', 'מה מצב המזגנים? כמה יש?', 'מזגן ישן צורך הרבה חשמל', 14, false),
('visit', 'comfort', 'מהו כיוון הדירה? איפה נכנס אור?', 'דרום-מערב = שמש אחה"צ', 15, false),
('visit', 'comfort', 'מה רמת הרעש מהרחוב?', 'בדוק בשעות שונות', 16, false),
('visit', 'comfort', 'האם יש קליטה סלולרית טובה?', 'בדוק בכל החדרים', 17, false),
('visit', 'safety', 'האם יש גלאי עשן? כיבוי אש?', 'דרישה בסיסית לבטיחות', 18, false),
('visit', 'neighborhood', 'מה אופי השכונה? שקט/תוסס?', 'בדוק ביום ובלילה', 19, false),
('pre_sign', 'contract', 'מי אחראי על תיקוני שגרה?', 'ודא שזה כתוב בחוזה', 20, true),
('pre_sign', 'contract', 'האם ייערך פרוטוקול מסירה?', 'חובה לתעד מצב הדירה בכניסה', 21, true),
('pre_sign', 'contract', 'האם ניתן לצאת לפני תום החוזה?', 'ומה התנאים/קנסות', 22, true),
('pre_sign', 'contract', 'מה קורה אם צריך תיקון גדול?', 'דוד, צנרת, מזגן מרכזי', 23, true),
('pre_sign', 'financial', 'מהם עלויות הכניסה? (צביעה, תיקונים)', 'לפעמים השוכר נדרש להשקיע', 24, false),
('pre_sign', 'legal', 'האם הדירה רשומה בטאבו? בעלות ברורה?', 'חשוב לוודא שהמשכיר הוא הבעלים', 25, true);

-- SEED red_flag_templates
INSERT INTO public.red_flag_templates (code, label_he, description_he, default_severity, category) VALUES
('moisture_found', 'נמצאה רטיבות/עובש', 'סימני רטיבות או עובש שנמצאו בביקור', 'high', 'condition'),
('no_mamad', 'אין ממ"ד', 'הדירה ללא מרחב מוגן דירתי', 'high', 'safety'),
('high_rent_for_area', 'שכר דירה גבוה ביחס לאזור', 'המחיר נראה גבוה משמעותית ממחירי השוק באזור', 'medium', 'financial'),
('old_electrical', 'חשמל ישן / לוח חשמל לא תקני', 'מערכת חשמל ישנה שדורשת שדרוג', 'high', 'safety'),
('no_contract_extension', 'אין אופציית הארכה', 'בעל הדירה לא מוכן להתחייב להארכה', 'medium', 'contract'),
('evasive_landlord', 'בעל דירה מתחמק', 'בעל הדירה לא עונה לשאלות ישירות או מסתיר מידע', 'high', 'trust'),
('structural_issues', 'בעיות מבניות', 'סדקים, שקיעה, או בעיות מבניות אחרות', 'critical', 'condition'),
('pest_signs', 'סימני מזיקים', 'סימנים לנמלים, ג׳וקים, עכברים או מזיקים אחרים', 'medium', 'condition'),
('no_heating', 'אין חימום', 'הדירה ללא פתרון חימום כלל', 'medium', 'comfort'),
('bad_plumbing', 'צנרת בעייתית', 'לחץ מים נמוך, נזילות, או בעיות אינסטלציה', 'high', 'condition'),
('noisy_street', 'רחוב רועש מאוד', 'רעש משמעותי מהרחוב שמשפיע על איכות החיים', 'medium', 'comfort'),
('no_natural_light', 'חוסר אור טבעי', 'הדירה חשוכה ללא מספיק חלונות או אור שמש', 'medium', 'comfort'),
('high_guarantee', 'ערבות גבוהה במיוחד', 'דרישת ערבות חריגה מעבר למקובל', 'medium', 'financial'),
('building_neglected', 'בניין מוזנח', 'חדר מדרגות מוזנח, אין תחזוקה שוטפת', 'medium', 'condition'),
('unclear_ownership', 'בעלות לא ברורה', 'לא ניתן לוודא שהמשכיר הוא בעל הדירה', 'critical', 'legal');

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.properties;
ALTER PUBLICATION supabase_realtime ADD TABLE public.visits;
ALTER PUBLICATION supabase_realtime ADD TABLE public.property_red_flags;

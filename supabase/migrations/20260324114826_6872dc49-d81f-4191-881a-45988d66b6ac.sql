
-- Create a function to seed built-in field definitions for a workspace
CREATE OR REPLACE FUNCTION public.seed_builtin_field_definitions(_workspace_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only insert if workspace doesn't already have builtin fields
  IF EXISTS (SELECT 1 FROM property_field_definitions WHERE workspace_id = _workspace_id AND is_builtin = true LIMIT 1) THEN
    RETURN;
  END IF;

  INSERT INTO property_field_definitions (workspace_id, key_name, label_he, field_type, category, is_builtin, is_active, is_visible, show_in_add_form, show_in_detail, show_in_comparison, order_index)
  VALUES
    (_workspace_id, 'has_mamad', 'ממ"ד', 'boolean', 'מאפיינים', true, true, true, true, true, true, 1),
    (_workspace_id, 'has_parking', 'חניה', 'boolean', 'מאפיינים', true, true, true, true, true, true, 2),
    (_workspace_id, 'parking_type', 'סוג חניה', 'short_text', 'מאפיינים', true, true, true, true, true, false, 3),
    (_workspace_id, 'has_storage', 'מחסן', 'boolean', 'מאפיינים', true, true, true, true, true, true, 4),
    (_workspace_id, 'has_bars', 'סורגים', 'boolean', 'מאפיינים', true, true, true, true, true, false, 5),
    (_workspace_id, 'has_bathtub', 'אמבטיה', 'boolean', 'מאפיינים', true, true, true, true, true, false, 6),
    (_workspace_id, 'has_heating', 'חימום', 'boolean', 'מאפיינים', true, true, true, true, true, false, 7),
    (_workspace_id, 'heating_type', 'סוג חימום', 'short_text', 'מאפיינים', true, true, true, true, true, false, 8),
    (_workspace_id, 'double_glazed_windows', 'חלונות כפולים', 'boolean', 'מאפיינים', true, true, true, true, true, false, 9),
    (_workspace_id, 'has_balcony', 'מרפסת', 'boolean', 'מאפיינים', true, true, true, true, true, true, 10),
    (_workspace_id, 'balcony_sqm', 'שטח מרפסת (מ"ר)', 'number', 'מאפיינים', true, true, true, true, true, false, 11),
    (_workspace_id, 'safe_balcony', 'מרפסת בטוחה', 'boolean', 'מאפיינים', true, true, true, true, true, false, 12),
    (_workspace_id, 'has_elevator', 'מעלית', 'boolean', 'מאפיינים', true, true, true, true, true, true, 13),
    (_workspace_id, 'elevator_count', 'כמות מעליות', 'number', 'מאפיינים', true, true, true, true, true, false, 14),
    (_workspace_id, 'shabbat_elevator_count', 'מעליות שבת', 'number', 'מאפיינים', true, true, true, true, true, false, 15),
    (_workspace_id, 'has_ac', 'מזגן', 'boolean', 'מאפיינים', true, true, true, true, true, true, 16),
    (_workspace_id, 'ac_count', 'כמות מזגנים', 'number', 'מאפיינים', true, true, true, true, true, false, 17),
    (_workspace_id, 'ac_types', 'סוג/מיקום מזגנים', 'multi_select', 'מאפיינים', true, true, true, true, true, false, 18),
    (_workspace_id, 'steps_to_entrance', 'מדרגות לכניסה', 'number', 'מאפיינים', true, true, true, true, true, false, 19);

  -- Set default options for ac_types
  UPDATE property_field_definitions
  SET options_json = '[{"value":"mini_central","label_he":"מיני מרכזי"},{"value":"living_room","label_he":"מזגן בסלון"},{"value":"master_bedroom","label_he":"מזגן בחדר הורים"},{"value":"all_bedrooms","label_he":"מזגן בכל חדר שינה"},{"value":"extra_room","label_he":"מזגן בחדר נוסף / משרד"},{"value":"other","label_he":"אחר"}]'::jsonb
  WHERE workspace_id = _workspace_id AND key_name = 'ac_types' AND is_builtin = true;
END;
$$;

-- Seed for all existing workspaces
DO $$
DECLARE
  ws_id uuid;
BEGIN
  FOR ws_id IN SELECT id FROM workspaces LOOP
    PERFORM seed_builtin_field_definitions(ws_id);
  END LOOP;
END;
$$;

-- Also update handle_new_user to seed built-in fields for new workspaces
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  new_workspace_id UUID;
  _display_name TEXT;
  _invited_ws UUID;
BEGIN
  _display_name := COALESCE(NEW.raw_user_meta_data->>'display_name', '');

  BEGIN
    _invited_ws := (NEW.raw_user_meta_data->>'invited_to_workspace')::uuid;
  EXCEPTION WHEN OTHERS THEN
    _invited_ws := NULL;
  END;

  IF _invited_ws IS NOT NULL AND EXISTS (SELECT 1 FROM public.workspaces WHERE id = _invited_ws) THEN
    new_workspace_id := _invited_ws;

    INSERT INTO public.profiles (user_id, workspace_id, display_name)
    VALUES (NEW.id, new_workspace_id, _display_name);

    INSERT INTO public.workspace_preferences (workspace_id)
    VALUES (new_workspace_id)
    ON CONFLICT (workspace_id) DO NOTHING;
  ELSE
    INSERT INTO public.workspaces (name, owner_user_id)
    VALUES ('החיפוש של ' || COALESCE(NULLIF(_display_name, ''), 'משתמש חדש'), NEW.id)
    RETURNING id INTO new_workspace_id;

    INSERT INTO public.profiles (user_id, workspace_id, display_name)
    VALUES (NEW.id, new_workspace_id, _display_name);

    INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
    VALUES (new_workspace_id, NEW.id, 'owner', 'accepted', now());

    INSERT INTO public.workspace_preferences (workspace_id) VALUES (new_workspace_id);

    -- Seed built-in field definitions for new workspace
    PERFORM seed_builtin_field_definitions(new_workspace_id);
  END IF;

  RETURN NEW;
END;
$function$;

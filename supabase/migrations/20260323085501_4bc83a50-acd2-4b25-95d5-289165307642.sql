CREATE OR REPLACE FUNCTION public.ensure_current_user_workspace()
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _user_id uuid;
  _workspace_id uuid;
  _display_name text;
BEGIN
  _user_id := auth.uid();
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Step 1: Resolve any pending invites for this user
  UPDATE public.workspace_members
  SET invitation_status = 'accepted', joined_at = COALESCE(joined_at, now())
  WHERE user_id = _user_id AND invitation_status = 'pending';

  -- Step 2: Prefer workspace where user is OWNER (has their data)
  SELECT workspace_id INTO _workspace_id
  FROM public.workspace_members
  WHERE user_id = _user_id AND invitation_status = 'accepted' AND role = 'owner'
  ORDER BY joined_at ASC NULLS LAST
  LIMIT 1;

  IF _workspace_id IS NOT NULL THEN
    UPDATE public.profiles SET workspace_id = _workspace_id WHERE user_id = _user_id;
    INSERT INTO public.workspace_preferences (workspace_id)
    VALUES (_workspace_id)
    ON CONFLICT (workspace_id) DO NOTHING;
    RETURN _workspace_id;
  END IF;

  -- Step 3: Fall back to any accepted membership
  SELECT workspace_id INTO _workspace_id
  FROM public.workspace_members
  WHERE user_id = _user_id AND invitation_status = 'accepted'
  ORDER BY joined_at DESC NULLS LAST
  LIMIT 1;

  IF _workspace_id IS NOT NULL THEN
    UPDATE public.profiles SET workspace_id = _workspace_id WHERE user_id = _user_id;
    INSERT INTO public.workspace_preferences (workspace_id)
    VALUES (_workspace_id)
    ON CONFLICT (workspace_id) DO NOTHING;
    RETURN _workspace_id;
  END IF;

  -- Step 4: Check profile workspace_id without membership (orphaned)
  SELECT workspace_id INTO _workspace_id
  FROM public.profiles
  WHERE user_id = _user_id AND workspace_id IS NOT NULL
  LIMIT 1;

  IF _workspace_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.workspaces WHERE id = _workspace_id) THEN
    INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
    VALUES (_workspace_id, _user_id, 'owner', 'accepted', now())
    ON CONFLICT DO NOTHING;
    INSERT INTO public.workspace_preferences (workspace_id)
    VALUES (_workspace_id)
    ON CONFLICT (workspace_id) DO NOTHING;
    RETURN _workspace_id;
  END IF;

  -- Step 5: Create new workspace as last resort
  SELECT COALESCE(
    (SELECT raw_user_meta_data->>'display_name' FROM auth.users WHERE id = _user_id),
    ''
  ) INTO _display_name;

  INSERT INTO public.workspaces (name, owner_user_id)
  VALUES ('החיפוש של ' || COALESCE(NULLIF(_display_name, ''), 'משתמש חדש'), _user_id)
  RETURNING id INTO _workspace_id;

  INSERT INTO public.profiles (user_id, workspace_id, display_name)
  VALUES (_user_id, _workspace_id, _display_name)
  ON CONFLICT (user_id) DO UPDATE SET workspace_id = _workspace_id;

  INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
  VALUES (_workspace_id, _user_id, 'owner', 'accepted', now())
  ON CONFLICT DO NOTHING;

  INSERT INTO public.workspace_preferences (workspace_id)
  VALUES (_workspace_id)
  ON CONFLICT (workspace_id) DO NOTHING;

  RETURN _workspace_id;
END;
$function$;
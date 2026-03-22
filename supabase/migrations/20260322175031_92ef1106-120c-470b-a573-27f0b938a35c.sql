
-- 1. Update handle_new_user: skip workspace creation for invited users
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

  -- Check if user was invited to a specific workspace
  BEGIN
    _invited_ws := (NEW.raw_user_meta_data->>'invited_to_workspace')::uuid;
  EXCEPTION WHEN OTHERS THEN
    _invited_ws := NULL;
  END;

  IF _invited_ws IS NOT NULL AND EXISTS (SELECT 1 FROM public.workspaces WHERE id = _invited_ws) THEN
    -- Invited user: point profile to inviter's workspace, do NOT create new workspace
    new_workspace_id := _invited_ws;

    INSERT INTO public.profiles (user_id, workspace_id, display_name)
    VALUES (NEW.id, new_workspace_id, _display_name);

    -- Ensure preferences exist (already created by inviter, just safety net)
    INSERT INTO public.workspace_preferences (workspace_id)
    VALUES (new_workspace_id)
    ON CONFLICT (workspace_id) DO NOTHING;
  ELSE
    -- Normal signup: create workspace, profile, membership, preferences
    INSERT INTO public.workspaces (name, owner_user_id)
    VALUES ('החיפוש של ' || COALESCE(NULLIF(_display_name, ''), 'משתמש חדש'), NEW.id)
    RETURNING id INTO new_workspace_id;

    INSERT INTO public.profiles (user_id, workspace_id, display_name)
    VALUES (NEW.id, new_workspace_id, _display_name);

    INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
    VALUES (new_workspace_id, NEW.id, 'owner', 'accepted', now());

    INSERT INTO public.workspace_preferences (workspace_id) VALUES (new_workspace_id);
  END IF;

  RETURN NEW;
END;
$function$;

-- 2. Update ensure_current_user_workspace: resolve pending invites + prefer profile workspace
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

  -- Step 2: Check profile's workspace_id first (set by invite flow)
  SELECT workspace_id INTO _workspace_id
  FROM public.profiles
  WHERE user_id = _user_id AND workspace_id IS NOT NULL
  LIMIT 1;

  IF _workspace_id IS NOT NULL THEN
    -- Verify workspace exists and user has accepted membership
    IF EXISTS (
      SELECT 1 FROM public.workspaces WHERE id = _workspace_id
    ) AND EXISTS (
      SELECT 1 FROM public.workspace_members
      WHERE workspace_id = _workspace_id AND user_id = _user_id AND invitation_status = 'accepted'
    ) THEN
      INSERT INTO public.workspace_preferences (workspace_id)
      VALUES (_workspace_id)
      ON CONFLICT (workspace_id) DO NOTHING;
      RETURN _workspace_id;
    END IF;
  END IF;

  -- Step 3: Find most recently joined accepted membership
  SELECT workspace_id INTO _workspace_id
  FROM public.workspace_members
  WHERE user_id = _user_id AND invitation_status = 'accepted'
  ORDER BY joined_at DESC NULLS LAST
  LIMIT 1;

  IF _workspace_id IS NOT NULL THEN
    -- Sync profile to match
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

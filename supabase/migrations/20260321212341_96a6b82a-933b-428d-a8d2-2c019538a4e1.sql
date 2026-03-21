-- Idempotent self-healing RPC: ensures current user has workspace, profile, membership, preferences
CREATE OR REPLACE FUNCTION public.ensure_current_user_workspace()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id uuid;
  _workspace_id uuid;
  _display_name text;
BEGIN
  _user_id := auth.uid();
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Try to find existing membership
  SELECT workspace_id INTO _workspace_id
  FROM public.workspace_members
  WHERE user_id = _user_id AND invitation_status = 'accepted'
  LIMIT 1;

  IF _workspace_id IS NOT NULL THEN
    -- Ensure preferences exist
    INSERT INTO public.workspace_preferences (workspace_id)
    VALUES (_workspace_id)
    ON CONFLICT (workspace_id) DO NOTHING;
    RETURN _workspace_id;
  END IF;

  -- Check if user has a profile with workspace_id but no membership
  SELECT workspace_id INTO _workspace_id
  FROM public.profiles
  WHERE user_id = _user_id AND workspace_id IS NOT NULL
  LIMIT 1;

  IF _workspace_id IS NOT NULL THEN
    -- Check workspace exists
    IF EXISTS (SELECT 1 FROM public.workspaces WHERE id = _workspace_id) THEN
      INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
      VALUES (_workspace_id, _user_id, 'owner', 'accepted', now())
      ON CONFLICT DO NOTHING;
      INSERT INTO public.workspace_preferences (workspace_id)
      VALUES (_workspace_id)
      ON CONFLICT (workspace_id) DO NOTHING;
      RETURN _workspace_id;
    END IF;
  END IF;

  -- Get display name from auth metadata
  SELECT COALESCE(
    (SELECT raw_user_meta_data->>'display_name' FROM auth.users WHERE id = _user_id),
    ''
  ) INTO _display_name;

  -- Create new workspace
  INSERT INTO public.workspaces (name, owner_user_id)
  VALUES ('החיפוש של ' || COALESCE(NULLIF(_display_name, ''), 'משתמש חדש'), _user_id)
  RETURNING id INTO _workspace_id;

  -- Upsert profile
  INSERT INTO public.profiles (user_id, workspace_id, display_name)
  VALUES (_user_id, _workspace_id, _display_name)
  ON CONFLICT (user_id) DO UPDATE SET workspace_id = _workspace_id;

  -- Create membership
  INSERT INTO public.workspace_members (workspace_id, user_id, role, invitation_status, joined_at)
  VALUES (_workspace_id, _user_id, 'owner', 'accepted', now())
  ON CONFLICT DO NOTHING;

  -- Create preferences
  INSERT INTO public.workspace_preferences (workspace_id)
  VALUES (_workspace_id)
  ON CONFLICT (workspace_id) DO NOTHING;

  RETURN _workspace_id;
END;
$$;

-- Re-create the signup trigger (idempotent)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Add unique constraint on profiles.user_id if not exists (needed for ON CONFLICT)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_user_id_key'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);
  END IF;
END $$;
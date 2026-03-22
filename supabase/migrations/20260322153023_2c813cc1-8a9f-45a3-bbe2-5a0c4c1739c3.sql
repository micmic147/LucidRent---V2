
-- Make property-media bucket private
UPDATE storage.buckets SET public = false WHERE id = 'property-media';

-- Drop overly permissive storage policies
DROP POLICY IF EXISTS "Anyone can view property media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload property media" ON storage.objects;

-- Workspace members can view media (via property_media table join)
CREATE POLICY "Workspace members can view property media" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'property-media'
    AND (storage.foldername(name))[1] IN (
      SELECT workspace_id::text FROM public.workspace_members
      WHERE user_id = auth.uid() AND invitation_status = 'accepted'
    )
  );

-- Workspace members can upload to their workspace folder
CREATE POLICY "Workspace members can upload property media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'property-media'
    AND (storage.foldername(name))[1] IN (
      SELECT workspace_id::text FROM public.workspace_members
      WHERE user_id = auth.uid() AND invitation_status = 'accepted'
    )
  );

-- Workspace members can delete media from their workspace
CREATE POLICY "Workspace members can delete property media" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'property-media'
    AND (storage.foldername(name))[1] IN (
      SELECT workspace_id::text FROM public.workspace_members
      WHERE user_id = auth.uid() AND invitation_status = 'accepted'
    )
  );

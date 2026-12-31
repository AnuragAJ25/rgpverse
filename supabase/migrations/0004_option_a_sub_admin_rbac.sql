-- Migration 0004: Option A Contribution System (Admin + Sub-Admin RBAC)
-- Reuses existing public.admin_profiles, public.contributions, and contributions-private bucket.
-- No duplicate tables and no custom password storage.

-- 1. Extend admin_profiles role constraint to include 'sub_admin'
ALTER TABLE public.admin_profiles
  DROP CONSTRAINT IF EXISTS admin_profiles_role_check;

ALTER TABLE public.admin_profiles
  ADD CONSTRAINT admin_profiles_role_check
  CHECK (role IN ('super_admin', 'moderator', 'sub_admin'));

-- 2. Track the authenticated uploader on contributions
ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS uploaded_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_contributions_uploader
  ON public.contributions(uploaded_by_user_id, created_at DESC);

-- 3. Strict role helper functions (Sub-Admins do NOT satisfy is_active_admin())
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND role IN ('super_admin', 'moderator')
      AND is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_active_sub_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND role = 'sub_admin'
      AND is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- 4. Sub-Admin RLS policies on contributions (strictly own rows, PENDING only on insert)
DROP POLICY IF EXISTS "Sub-admins can insert own contributions" ON public.contributions;
CREATE POLICY "Sub-admins can insert own contributions"
  ON public.contributions FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_sub_admin()
    AND uploaded_by_user_id = auth.uid()
    AND status = 'PENDING'
  );

DROP POLICY IF EXISTS "Sub-admins can view own contributions" ON public.contributions;
CREATE POLICY "Sub-admins can view own contributions"
  ON public.contributions FOR SELECT
  TO authenticated
  USING (
    public.is_active_sub_admin()
    AND uploaded_by_user_id = auth.uid()
  );

-- 5. Storage policy: Sub-Admins can ONLY upload to their own UUID folder in contributions-private
-- They cannot read, list, update, or delete other users' files or write to question-papers-public.
DROP POLICY IF EXISTS "Sub-admins can upload to own folder" ON storage.objects;
CREATE POLICY "Sub-admins can upload to own folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'contributions-private'
    AND public.is_active_sub_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 6. Ensure required table-level GRANTs remain in place (RLS enforces row visibility)
GRANT SELECT, INSERT ON TABLE public.contributions TO authenticated;

-- Migration 0003: Table-level GRANTs for RLS-enforced access
-- Preserves all existing data and keeps Row Level Security strictly enabled.
-- RLS policies still control which rows anon vs active admins can read/write.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public read access (filtered by existing RLS SELECT policies)
GRANT SELECT ON TABLE
  public.academic_years,
  public.branches,
  public.semesters,
  public.schemes,
  public.subjects,
  public.examination_types,
  public.question_papers,
  public.site_settings
TO anon, authenticated;

-- Authenticated privileges (strictly restricted by is_active_admin() RLS policies)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.admin_profiles,
  public.academic_years,
  public.branches,
  public.semesters,
  public.schemes,
  public.subjects,
  public.examination_types,
  public.question_papers,
  public.contributions,
  public.admin_activity_logs,
  public.site_settings
TO authenticated, service_role;

-- Ensure self-lookup works cleanly for admin_profiles authorization check
DROP POLICY IF EXISTS "Users can check own admin profile" ON public.admin_profiles;
CREATE POLICY "Users can check own admin profile"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

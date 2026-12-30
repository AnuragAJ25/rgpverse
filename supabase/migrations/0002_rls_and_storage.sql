-- RGPVERSE Row Level Security (RLS) & Storage Policies

-- Helper function to check if current authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Enable RLS on all tables
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.examination_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (No student auth required)
CREATE POLICY "Public can read active academic years"
  ON public.academic_years FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Public can read active semesters"
  ON public.semesters FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Public can read active branches"
  ON public.branches FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Public can read active schemes"
  ON public.schemes FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Public can read active non-archived subjects"
  ON public.subjects FOR SELECT
  USING (is_active = TRUE AND is_archived = FALSE);

CREATE POLICY "Public can read active examination types"
  ON public.examination_types FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Public can read visible non-archived question papers"
  ON public.question_papers FOR SELECT
  USING (is_visible = TRUE AND is_archived = FALSE);

CREATE POLICY "Public can read public site settings"
  ON public.site_settings FOR SELECT
  USING (key IN ('public_config', 'upload_limits', 'contribution_settings'));

-- Admin Policies (Full access for active admins)
CREATE POLICY "Admins can read own and team profiles"
  ON public.admin_profiles FOR SELECT
  USING (public.is_active_admin());

CREATE POLICY "Admins can manage academic years"
  ON public.academic_years FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage semesters"
  ON public.semesters FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage branches"
  ON public.branches FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage schemes"
  ON public.schemes FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage subjects"
  ON public.subjects FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage examination types"
  ON public.examination_types FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage question papers"
  ON public.question_papers FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Contributions: ONLY admins can read/update/delete via RLS.
-- Public submissions and status lookups go through hardened Next.js API Route Handlers using service_role.
CREATE POLICY "Admins can manage contributions"
  ON public.contributions FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can read and insert activity logs"
  ON public.admin_activity_logs FOR SELECT
  USING (public.is_active_admin());

CREATE POLICY "Admins can insert activity logs"
  ON public.admin_activity_logs FOR INSERT
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('contributions-private', 'contributions-private', FALSE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('question-papers-public', 'question-papers-public', TRUE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
CREATE POLICY "Public can read approved question papers"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'question-papers-public');

CREATE POLICY "Admins can upload/manage public question papers"
  ON storage.objects FOR ALL
  USING (bucket_id = 'question-papers-public' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'question-papers-public' AND public.is_active_admin());

CREATE POLICY "Admins can read/manage private contributions"
  ON storage.objects FOR ALL
  USING (bucket_id = 'contributions-private' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'contributions-private' AND public.is_active_admin());

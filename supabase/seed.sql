-- RGPVERSE Ground-Truth Seed Data
-- Based strictly on RGPVERSE_Final_Corrected_Mapping.docx

BEGIN;

-- 1. Academic Years
INSERT INTO public.academic_years (year_number, name, slug, description, display_order)
VALUES
  (1, '1st Year', '1st-year', 'First Year Engineering (Semesters 1 & 2)', 1),
  (2, '2nd Year', '2nd-year', 'Second Year Engineering (Semesters 3 & 4)', 2),
  (3, '3rd Year', '3rd-year', 'Third Year Engineering (Semesters 5 & 6)', 3),
  (4, '4th Year', '4th-year', 'Fourth Year Engineering (Semesters 7 & 8)', 4)
ON CONFLICT (year_number) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- 2. Examination Types
INSERT INTO public.examination_types (code, name, slug, display_order)
VALUES
  ('mid_sem_1', 'Mid Sem 1', 'mid-sem-1', 1),
  ('mid_sem_2', 'Mid Sem 2', 'mid-sem-2', 2)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name;

-- 3. Semesters
DO $$
DECLARE
  y1 UUID; y2 UUID; y3 UUID; y4 UUID;
BEGIN
  SELECT id INTO y1 FROM public.academic_years WHERE year_number = 1;
  SELECT id INTO y2 FROM public.academic_years WHERE year_number = 2;
  SELECT id INTO y3 FROM public.academic_years WHERE year_number = 3;
  SELECT id INTO y4 FROM public.academic_years WHERE year_number = 4;

  INSERT INTO public.semesters (academic_year_id, semester_number, name, slug, verification_status, notes)
  VALUES
    (y1, 1, 'Semester 1', 'semester-1', 'verified', 'Common scheme Sets A & B for mapped branches; newer branches pending scheme confirmation.'),
    (y1, 2, 'Semester 2', 'semester-2', 'verified', 'Common scheme Sets A & B for mapped branches; newer branches pending scheme confirmation.'),
    (y2, 3, 'Semester 3', 'semester-3', 'verified', 'Verified across all 10 branches.'),
    (y2, 4, 'Semester 4', 'semester-4', 'verified', 'Verified for CSE, AIML (both schemes), AIDS, DS, CY, ECE, EE, CE. ECACT & ME pending verification.'),
    (y3, 5, 'Semester 5', 'semester-5', 'verified', 'Verified across all 10 branches including Departmental and Open Electives.'),
    (y3, 6, 'Semester 6', 'semester-6', 'pending_verification', 'Pending verification: RGPV scheme screenshots for Semester 6 not yet supplied.'),
    (y4, 7, 'Semester 7', 'semester-7', 'pending_verification', 'Pending verification: RGPV scheme screenshots for Semester 7 not yet supplied.'),
    (y4, 8, 'Semester 8', 'semester-8', 'pending_verification', 'Pending verification: RGPV scheme screenshots for Semester 8 not yet supplied.')
  ON CONFLICT (semester_number) DO UPDATE SET
    verification_status = EXCLUDED.verification_status,
    notes = EXCLUDED.notes;
END $$;

-- 4. Branches (Exact 10 branches)
INSERT INTO public.branches (code, name, slug, description, display_order)
VALUES
  ('CSE', 'Computer Science Engineering', 'cse', 'B.Tech Computer Science & Engineering', 1),
  ('AIML', 'Artificial Intelligence & Machine Learning', 'aiml', 'B.Tech Artificial Intelligence & Machine Learning', 2),
  ('AIDS', 'Artificial Intelligence & Data Science', 'aids', 'B.Tech Artificial Intelligence & Data Science', 3),
  ('DS', 'Data Science', 'data-science', 'B.Tech Data Science', 4),
  ('CY', 'Cyber Security', 'cyber-security', 'B.Tech Cyber Security', 5),
  ('ECE', 'Electronics & Communication Engineering', 'ece', 'B.Tech Electronics & Communication Engineering', 6),
  ('ECACT', 'Electronics & Communication – Advanced Communication Technology', 'ecact', 'B.Tech EC – Advanced Communication Technology', 7),
  ('EE', 'Electrical Engineering', 'electrical-engineering', 'B.Tech Electrical Engineering', 8),
  ('ME', 'Mechanical Engineering', 'mechanical-engineering', 'B.Tech Mechanical Engineering', 9),
  ('CE', 'Civil Engineering', 'civil-engineering', 'B.Tech Civil Engineering', 10)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  display_order = EXCLUDED.display_order;

-- 5. Default Site Settings
INSERT INTO public.site_settings (key, value, description)
VALUES
  ('public_config', '{"site_name": "RGPVERSE", "tagline": "Your RGPV Question Paper Library", "contributions_enabled": true, "maintenance_mode": false}'::jsonb, 'Public website configuration'),
  ('upload_limits', '{"max_file_size_mb": 10, "allowed_types": ["image/jpeg", "image/png", "image/webp", "application/pdf"]}'::jsonb, 'Contribution and paper upload limits'),
  ('contribution_settings', '{"require_captcha": true, "default_allow_download": false, "auto_approve": false}'::jsonb, 'Moderation and download defaults')
ON CONFLICT (key) DO NOTHING;

-- 6. Schemes & Subjects Seeding Function
DO $$
DECLARE
  b_cse UUID; b_aiml UUID; b_aids UUID; b_ds UUID; b_cy UUID;
  b_ece UUID; b_ecact UUID; b_ee UUID; b_me UUID; b_ce UUID;
  s1 UUID; s2 UUID; s3 UUID; s4 UUID; s5 UUID;
  sch_id UUID;
BEGIN
  SELECT id INTO b_cse FROM public.branches WHERE code = 'CSE';
  SELECT id INTO b_aiml FROM public.branches WHERE code = 'AIML';
  SELECT id INTO b_aids FROM public.branches WHERE code = 'AIDS';
  SELECT id INTO b_ds FROM public.branches WHERE code = 'DS';
  SELECT id INTO b_cy FROM public.branches WHERE code = 'CY';
  SELECT id INTO b_ece FROM public.branches WHERE code = 'ECE';
  SELECT id INTO b_ecact FROM public.branches WHERE code = 'ECACT';
  SELECT id INTO b_ee FROM public.branches WHERE code = 'EE';
  SELECT id INTO b_me FROM public.branches WHERE code = 'ME';
  SELECT id INTO b_ce FROM public.branches WHERE code = 'CE';

  SELECT id INTO s1 FROM public.semesters WHERE semester_number = 1;
  SELECT id INTO s2 FROM public.semesters WHERE semester_number = 2;
  SELECT id INTO s3 FROM public.semesters WHERE semester_number = 3;
  SELECT id INTO s4 FROM public.semesters WHERE semester_number = 4;
  SELECT id INTO s5 FROM public.semesters WHERE semester_number = 5;

  -- ==========================================
  -- SEMESTER 1 (Set A: CSE, EE | Set B: ECE, ME, CE | Pending: AIML, AIDS, DS, CY, ECACT)
  -- ==========================================
  -- Set A Branches: CSE, EE
  FOREACH sch_id IN ARRAY ARRAY[b_cse, b_ee] LOOP
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
    VALUES (sch_id, s1, 'RGPV First Year – Set A', 'SEM1-SET-A', 'Common Scheme (Set A)', 'verified', 'Source group includes CS, IT, EE, EX, EI, FT, AT, MI, BT, BM')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified'
    RETURNING id INTO sch_id;

    INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug)
    SELECT s.branch_id, s1, sch_id, v.code, v.name, lower(b.slug || '-sem1-' || regexp_replace(v.code, '[^a-zA-Z0-9]+', '-', 'g'))
    FROM public.schemes s
    JOIN public.branches b ON b.id = s.branch_id
    CROSS JOIN (VALUES
      ('BT-1001', 'Engineering Chemistry'),
      ('BT-1002', 'Mathematics-I'),
      ('BT-1003', 'English'),
      ('BT-1004', 'Basic Electrical and Electronics Engineering'),
      ('BT-1005', 'Engineering Graphics')
    ) AS v(code, name)
    WHERE s.id = sch_id
    ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;
  END LOOP;

  -- Set B Branches: ECE, ME, CE
  FOREACH sch_id IN ARRAY ARRAY[b_ece, b_me, b_ce] LOOP
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
    VALUES (sch_id, s1, 'RGPV First Year – Set B', 'SEM1-SET-B', 'Common Scheme (Set B)', 'verified', 'Source group includes AU, ME, IP, CE, IEM, TX, EC, CM')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified'
    RETURNING id INTO sch_id;

    INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug)
    SELECT s.branch_id, s1, sch_id, v.code, v.name, lower(b.slug || '-sem1-' || regexp_replace(v.code, '[^a-zA-Z0-9]+', '-', 'g'))
    FROM public.schemes s
    JOIN public.branches b ON b.id = s.branch_id
    CROSS JOIN (VALUES
      ('BT-2001', 'Engineering Physics'),
      ('BT-1002', 'Mathematics-I'),
      ('BT-2003', 'Basic Mechanical Engineering'),
      ('BT-2004', 'Basic Civil Engineering & Engineering Mechanics'),
      ('BT-2005', 'Basic Computer Engineering')
    ) AS v(code, name)
    WHERE s.id = sch_id
    ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;
  END LOOP;

  -- Pending verification for newer branches in Sem 1
  FOREACH sch_id IN ARRAY ARRAY[b_aiml, b_aids, b_ds, b_cy, b_ecact] LOOP
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
    VALUES (sch_id, s1, 'Pending Scheme Confirmation', 'SEM1-PENDING', 'Pending Verification', 'pending_verification', 'Source material does not explicitly map this branch to Set A or Set B. Admin confirmation required.')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO NOTHING;
  END LOOP;

  -- ==========================================
  -- SEMESTER 2 (Set A: CSE, EE | Set B: ECE, ME, CE | Pending: AIML, AIDS, DS, CY, ECACT)
  -- ==========================================
  FOREACH sch_id IN ARRAY ARRAY[b_cse, b_ee] LOOP
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
    VALUES (sch_id, s2, 'RGPV First Year – Set A', 'SEM2-SET-A', 'Common Scheme (Set A)', 'verified', 'Source group includes CS, IT, EE, EX, EI, FT, AT, MI, BT, BM')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified'
    RETURNING id INTO sch_id;

    INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug)
    SELECT s.branch_id, s2, sch_id, v.code, v.name, lower(b.slug || '-sem2-' || regexp_replace(v.code, '[^a-zA-Z0-9]+', '-', 'g'))
    FROM public.schemes s
    JOIN public.branches b ON b.id = s.branch_id
    CROSS JOIN (VALUES
      ('BT-2001', 'Engineering Physics'),
      ('BT-2002', 'Mathematics-II'),
      ('BT-2003', 'Basic Mechanical Engineering'),
      ('BT-2004', 'Basic Civil Engineering & Engineering Mechanics'),
      ('BT-2005', 'Basic Computer Engineering')
    ) AS v(code, name)
    WHERE s.id = sch_id
    ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;
  END LOOP;

  FOREACH sch_id IN ARRAY ARRAY[b_ece, b_me, b_ce] LOOP
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
    VALUES (sch_id, s2, 'RGPV First Year – Set B', 'SEM2-SET-B', 'Common Scheme (Set B)', 'verified', 'Source group includes AU, ME, IP, CE, IEM, TX, EC, CM')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified'
    RETURNING id INTO sch_id;

    INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug)
    SELECT s.branch_id, s2, sch_id, v.code, v.name, lower(b.slug || '-sem2-' || regexp_replace(v.code, '[^a-zA-Z0-9]+', '-', 'g'))
    FROM public.schemes s
    JOIN public.branches b ON b.id = s.branch_id
    CROSS JOIN (VALUES
      ('BT-1001', 'Engineering Chemistry'),
      ('BT-2002', 'Mathematics-II'),
      ('BT-1003', 'English'),
      ('BT-1004', 'Basic Electrical and Electronics Engineering'),
      ('BT-1005', 'Engineering Graphics')
    ) AS v(code, name)
    WHERE s.id = sch_id
    ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;
  END LOOP;

  FOREACH sch_id IN ARRAY ARRAY[b_aiml, b_aids, b_ds, b_cy, b_ecact] LOOP
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
    VALUES (sch_id, s2, 'Pending Scheme Confirmation', 'SEM2-PENDING', 'Pending Verification', 'pending_verification', 'Source material does not explicitly map this branch to Set A or Set B. Admin confirmation required.')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO NOTHING;
  END LOOP;

  -- ==========================================
  -- SEMESTER 3 (All 10 Branches Verified)
  -- ==========================================
  -- CSE Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_cse, s3, 'RGPV CSE Sem 3 Scheme', 'CSE-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_cse, s3, sch_id, 'ES301', 'Energy & Environmental Engineering', 'cse-sem3-es301'),
    (b_cse, s3, sch_id, 'CS302', 'Discrete Structure', 'cse-sem3-cs302'),
    (b_cse, s3, sch_id, 'CS303', 'Data Structure', 'cse-sem3-cs303'),
    (b_cse, s3, sch_id, 'CS304', 'Digital Systems', 'cse-sem3-cs304'),
    (b_cse, s3, sch_id, 'CS305', 'Object Oriented Programming & Methodology', 'cse-sem3-cs305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIML Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_aiml, s3, 'RGPV AIML Sem 3 Scheme', 'AIML-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_aiml, s3, sch_id, 'AL301', 'Technical Communication', 'aiml-sem3-al301'),
    (b_aiml, s3, sch_id, 'AL302', 'Introduction to Probability and Statistics', 'aiml-sem3-al302'),
    (b_aiml, s3, sch_id, 'AL303', 'Data Structures', 'aiml-sem3-al303'),
    (b_aiml, s3, sch_id, 'AL304', 'Artificial Intelligence', 'aiml-sem3-al304'),
    (b_aiml, s3, sch_id, 'AL305', 'Object Oriented Programming & Methodology', 'aiml-sem3-al305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIDS Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_aids, s3, 'RGPV AIDS Sem 3 Scheme', 'AIDS-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_aids, s3, sch_id, 'AD301', 'Technical Communication', 'aids-sem3-ad301'),
    (b_aids, s3, sch_id, 'AD302', 'Probability and Statistics for Data Science', 'aids-sem3-ad302'),
    (b_aids, s3, sch_id, 'AD303', 'Data Structures', 'aids-sem3-ad303'),
    (b_aids, s3, sch_id, 'AD304', 'Artificial Intelligence', 'aids-sem3-ad304'),
    (b_aids, s3, sch_id, 'AD305', 'Object Oriented Programming & Methodology', 'aids-sem3-ad305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Data Science Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ds, s3, 'RGPV Data Science Sem 3 Scheme', 'DS-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ds, s3, sch_id, 'CD301', 'Technical Communication', 'ds-sem3-cd301'),
    (b_ds, s3, sch_id, 'CD302', 'Introduction to Probability and Statistics', 'ds-sem3-cd302'),
    (b_ds, s3, sch_id, 'CD303', 'Data Structures', 'ds-sem3-cd303'),
    (b_ds, s3, sch_id, 'CD304', 'Database Management Systems', 'ds-sem3-cd304'),
    (b_ds, s3, sch_id, 'CD305', 'Object Oriented Programming & Methodology', 'ds-sem3-cd305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Cyber Security Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_cy, s3, 'RGPV Cyber Security Sem 3 Scheme', 'CY-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_cy, s3, sch_id, 'CY301', 'Technical Communication', 'cy-sem3-cy301'),
    (b_cy, s3, sch_id, 'CY302', 'Fundamentals of Cryptography', 'cy-sem3-cy302'),
    (b_cy, s3, sch_id, 'CY303', 'Data Structures', 'cy-sem3-cy303'),
    (b_cy, s3, sch_id, 'CY304', 'Digital Systems', 'cy-sem3-cy304'),
    (b_cy, s3, sch_id, 'CY305', 'Object Oriented Programming & Methodology', 'cy-sem3-cy305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ECE Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ece, s3, 'RGPV ECE Sem 3 Scheme', 'ECE-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ece, s3, sch_id, 'BT301', 'Mathematics-III', 'ece-sem3-bt301'),
    (b_ece, s3, sch_id, 'EC302', 'Electronic Measurement & Instrumentation', 'ece-sem3-ec302'),
    (b_ece, s3, sch_id, 'EC303', 'Digital System Design', 'ece-sem3-ec303'),
    (b_ece, s3, sch_id, 'EC304', 'Electronic Devices', 'ece-sem3-ec304'),
    (b_ece, s3, sch_id, 'EC305', 'Network Analysis', 'ece-sem3-ec305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ECACT Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ecact, s3, 'RGPV ECACT Sem 3 Scheme', 'ECACT-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ecact, s3, sch_id, 'BT301', 'Mathematics-III', 'ecact-sem3-bt301'),
    (b_ecact, s3, sch_id, 'EA302', 'Probability Theory', 'ecact-sem3-ea302'),
    (b_ecact, s3, sch_id, 'EA303', 'Digital Electronics', 'ecact-sem3-ea303'),
    (b_ecact, s3, sch_id, 'EA304', 'Electronic Devices', 'ecact-sem3-ea304'),
    (b_ecact, s3, sch_id, 'EA305', 'Circuit Analysis', 'ecact-sem3-ea305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Electrical Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ee, s3, 'RGPV Electrical Sem 3 Scheme', 'EE-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ee, s3, sch_id, 'ES301', 'Energy & Environmental Engineering', 'ee-sem3-es301'),
    (b_ee, s3, sch_id, 'EE302', 'Electromagnetic Field & Materials', 'ee-sem3-ee302'),
    (b_ee, s3, sch_id, 'EE303', 'Electrical Measurement & Measuring Instruments', 'ee-sem3-ee303'),
    (b_ee, s3, sch_id, 'EE304', 'Analog Electronics', 'ee-sem3-ee304'),
    (b_ee, s3, sch_id, 'EE305', 'Network Analysis', 'ee-sem3-ee305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Mechanical Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_me, s3, 'RGPV Mechanical Sem 3 Scheme', 'ME-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_me, s3, sch_id, 'BT301', 'Mathematics-III', 'me-sem3-bt301'),
    (b_me, s3, sch_id, 'ME302', 'Thermodynamics', 'me-sem3-me302'),
    (b_me, s3, sch_id, 'ME303', 'Materials Technology', 'me-sem3-me303'),
    (b_me, s3, sch_id, 'ME304', 'Strength of Material', 'me-sem3-me304'),
    (b_me, s3, sch_id, 'ME305', 'Manufacturing Process', 'me-sem3-me305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Civil Sem 3
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ce, s3, 'RGPV Civil Sem 3 Scheme', 'CE-SEM3', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ce, s3, sch_id, 'BT301', 'Mathematics-III', 'ce-sem3-bt301'),
    (b_ce, s3, sch_id, 'CE302', 'Construction Materials', 'ce-sem3-ce302'),
    (b_ce, s3, sch_id, 'CE303', 'Surveying', 'ce-sem3-ce303'),
    (b_ce, s3, sch_id, 'CE304', 'Building Planning & Architecture', 'ce-sem3-ce304'),
    (b_ce, s3, sch_id, 'CE305', 'Strength of Materials', 'ce-sem3-ce305')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ==========================================
  -- SEMESTER 4
  -- ==========================================
  -- CSE Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_cse, s4, 'RGPV CSE Sem 4 Scheme', 'CSE-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_cse, s4, sch_id, 'BT401', 'Mathematics-III', 'cse-sem4-bt401'),
    (b_cse, s4, sch_id, 'CS402', 'Analysis Design of Algorithm', 'cse-sem4-cs402'),
    (b_cse, s4, sch_id, 'CS403', 'Software Engineering', 'cse-sem4-cs403'),
    (b_cse, s4, sch_id, 'CS404', 'Computer Organization & Architecture', 'cse-sem4-cs404'),
    (b_cse, s4, sch_id, 'CS405', 'Operating Systems', 'cse-sem4-cs405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIML Sem 4 (Scheme 1: Earlier AL-coded scheme)
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, notes)
  VALUES (b_aiml, s4, 'AIML AL-Coded Scheme', 'AIML-SEM4-AL', 'Earlier Admission Scheme', 'Retained separately from 2024 AI-coded scheme.')
  ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_aiml, s4, sch_id, 'AL401', 'Introduction to Discrete Structure & Linear Algebra', 'aiml-sem4-al401'),
    (b_aiml, s4, sch_id, 'AL402', 'Analysis & Design of Algorithms', 'aiml-sem4-al402'),
    (b_aiml, s4, sch_id, 'AL403', 'Software Engineering', 'aiml-sem4-al403'),
    (b_aiml, s4, sch_id, 'AL404', 'Computer Organization & Architecture', 'aiml-sem4-al404'),
    (b_aiml, s4, sch_id, 'AL405', 'Machine Learning', 'aiml-sem4-al405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIML Sem 4 (Scheme 2: Separate AIML 2024 Scheme)
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, notes)
  VALUES (b_aiml, s4, 'AIML 2024 Scheme', 'AIML-SEM4-2024', '2024 Scheme (AI-coded)', 'Separate AIML 2024 scheme; not merged with AL-coded scheme.')
  ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_aiml, s4, sch_id, 'AI401', 'Introduction to Discrete Structure & Linear Algebra', 'aiml-sem4-ai401'),
    (b_aiml, s4, sch_id, 'AI402', 'Analysis & Design of Algorithms', 'aiml-sem4-ai402'),
    (b_aiml, s4, sch_id, 'AI403', 'Computer Organization & Architecture', 'aiml-sem4-ai403'),
    (b_aiml, s4, sch_id, 'AI404', 'Digital Circuits and System', 'aiml-sem4-ai404'),
    (b_aiml, s4, sch_id, 'AI405', 'Knowledge Representation and Reasoning', 'aiml-sem4-ai405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIDS Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_aids, s4, 'RGPV AIDS Sem 4 Scheme', 'AIDS-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_aids, s4, sch_id, 'BT401', 'Mathematics-III', 'aids-sem4-bt401'),
    (b_aids, s4, sch_id, 'AD402', 'Database Management Systems', 'aids-sem4-ad402'),
    (b_aids, s4, sch_id, 'AD403', 'Software Engineering with Agile Methodology', 'aids-sem4-ad403'),
    (b_aids, s4, sch_id, 'AD404', 'Data Science', 'aids-sem4-ad404'),
    (b_aids, s4, sch_id, 'AD405', 'Operating Systems', 'aids-sem4-ad405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Data Science Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ds, s4, 'RGPV Data Science Sem 4 Scheme', 'DS-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ds, s4, sch_id, 'CD401', 'Introduction to Discrete Structure & Linear Algebra', 'ds-sem4-cd401'),
    (b_ds, s4, sch_id, 'CD402', 'Analysis & Design of Algorithms', 'ds-sem4-cd402'),
    (b_ds, s4, sch_id, 'CD403', 'Software Engineering', 'ds-sem4-cd403'),
    (b_ds, s4, sch_id, 'CD404', 'Introduction to Data Science', 'ds-sem4-cd404'),
    (b_ds, s4, sch_id, 'CD405', 'Operating Systems', 'ds-sem4-cd405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Cyber Security Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_cy, s4, 'RGPV Cyber Security Sem 4 Scheme', 'CY-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_cy, s4, sch_id, 'CY401', 'Introduction to Linear Algebra', 'cy-sem4-cy401'),
    (b_cy, s4, sch_id, 'CY402', 'Fundamental of Cyber Security', 'cy-sem4-cy402'),
    (b_cy, s4, sch_id, 'CY403', 'Computer Networks', 'cy-sem4-cy403'),
    (b_cy, s4, sch_id, 'CY404', 'Operating Systems', 'cy-sem4-cy404'),
    (b_cy, s4, sch_id, 'CY405', 'Data Base Management System', 'cy-sem4-cy405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ECE Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ece, s4, 'RGPV ECE Sem 4 Scheme', 'ECE-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ece, s4, sch_id, 'ES401', 'Energy & Environmental Engineering', 'ece-sem4-es401'),
    (b_ece, s4, sch_id, 'EC402', 'Signals & Systems', 'ece-sem4-ec402'),
    (b_ece, s4, sch_id, 'EC403', 'Analog Communication', 'ece-sem4-ec403'),
    (b_ece, s4, sch_id, 'EC404', 'Control System', 'ece-sem4-ec404'),
    (b_ece, s4, sch_id, 'EC405', 'Analog Circuits', 'ece-sem4-ec405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ECACT Sem 4 (Pending Verification - NOT fabricated)
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
  VALUES (b_ecact, s4, 'ECACT Sem 4 (Pending Verification)', 'ECACT-SEM4-PENDING', 'Pending Verification', 'pending_verification', 'No verified subject list available; requires ECACT-specific RGPV scheme screenshot.')
  ON CONFLICT (branch_id, semester_id, scheme_code) DO NOTHING;

  -- Electrical Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ee, s4, 'RGPV Electrical Sem 4 Scheme', 'EE-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ee, s4, sch_id, 'BT401', 'Mathematics-III', 'ee-sem4-bt401'),
    (b_ee, s4, sch_id, 'EE402', 'Electrical Machine-I', 'ee-sem4-ee402'),
    (b_ee, s4, sch_id, 'EE403', 'Digital Electronics & Logic Design (DELD)', 'ee-sem4-ee403'),
    (b_ee, s4, sch_id, 'EE404', 'Power System-I', 'ee-sem4-ee404'),
    (b_ee, s4, sch_id, 'EE405', 'Control System', 'ee-sem4-ee405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Mechanical Sem 4 (Pending Verification - NOT fabricated)
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status, notes)
  VALUES (b_me, s4, 'Mechanical Sem 4 (Pending Verification)', 'ME-SEM4-PENDING', 'Pending Verification', 'pending_verification', 'Semester 4 Mechanical Engineering screenshot was not present in supplied material.')
  ON CONFLICT (branch_id, semester_id, scheme_code) DO NOTHING;

  -- Civil Sem 4
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ce, s4, 'RGPV Civil Sem 4 Scheme', 'CE-SEM4', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug) VALUES
    (b_ce, s4, sch_id, 'ES401', 'Energy & Environmental Engineering', 'ce-sem4-es401'),
    (b_ce, s4, sch_id, 'CE402', 'Construction Technology', 'ce-sem4-ce402'),
    (b_ce, s4, sch_id, 'CE403', 'Structural Analysis-I', 'ce-sem4-ce403'),
    (b_ce, s4, sch_id, 'CE404', 'Transportation Engineering-I', 'ce-sem4-ce404'),
    (b_ce, s4, sch_id, 'CE405', 'Engineering Geology & Remote Sensing', 'ce-sem4-ce405')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ==========================================
  -- SEMESTER 5 (All 10 Branches + Electives)
  -- ==========================================
  -- CSE Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_cse, s5, 'RGPV CSE Sem 5 Scheme', 'CSE-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_cse, s5, sch_id, 'CS-501', 'Theory of Computation', 'cse-sem5-cs-501', false, null, '[]'::jsonb),
    (b_cse, s5, sch_id, 'CS-502', 'Database Management Systems', 'cse-sem5-cs-502', false, null, '[]'::jsonb),
    (b_cse, s5, sch_id, 'CS-503', 'Departmental Elective', 'cse-sem5-cs-503', true, 'Departmental Elective', '[]'::jsonb),
    (b_cse, s5, sch_id, 'CS-504', 'Open Elective', 'cse-sem5-cs-504', true, 'Open Elective', '[]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIML Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_aiml, s5, 'RGPV AIML Sem 5 Scheme', 'AIML-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_aiml, s5, sch_id, 'AL-501', 'Operating Systems', 'aiml-sem5-al-501', false, null, '[]'::jsonb),
    (b_aiml, s5, sch_id, 'AL-502', 'Database Management Systems', 'aiml-sem5-al-502', false, null, '[]'::jsonb),
    (b_aiml, s5, sch_id, 'AL-503', 'Departmental Elective', 'aiml-sem5-al-503', true, 'Departmental Elective', '["Information Retrieval", "Deep Learning", "Optimization Techniques in Machine Learning"]'::jsonb),
    (b_aiml, s5, sch_id, 'AL-504', 'Open Elective', 'aiml-sem5-al-504', true, 'Open Elective', '["AI in Health Care", "Natural Language Processing", "Computational Intelligence"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- AIDS Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_aids, s5, 'RGPV AIDS Sem 5 Scheme', 'AIDS-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_aids, s5, sch_id, 'AD-501', 'Theory of Computation', 'aids-sem5-ad-501', false, null, '[]'::jsonb),
    (b_aids, s5, sch_id, 'AD-502', 'Machine Learning', 'aids-sem5-ad-502', false, null, '[]'::jsonb),
    (b_aids, s5, sch_id, 'AD-503', 'Departmental Elective', 'aids-sem5-ad-503', true, 'Departmental Elective', '[]'::jsonb),
    (b_aids, s5, sch_id, 'AD-504', 'Open Elective', 'aids-sem5-ad-504', true, 'Open Elective', '[]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Data Science Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ds, s5, 'RGPV Data Science Sem 5 Scheme', 'DS-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_ds, s5, sch_id, 'CD-501', 'Theory of Computation', 'ds-sem5-cd-501', false, null, '[]'::jsonb),
    (b_ds, s5, sch_id, 'CD-502', 'Machine Learning', 'ds-sem5-cd-502', false, null, '[]'::jsonb),
    (b_ds, s5, sch_id, 'CD-503', 'Departmental Elective', 'ds-sem5-cd-503', true, 'Departmental Elective', '["Internet and Web Technology", "Computer Graphics & Multimedia", "Computer Organization & Architecture"]'::jsonb),
    (b_ds, s5, sch_id, 'CD-504', 'Open Elective', 'ds-sem5-cd-504', true, 'Open Elective', '["Management Information System", "Game Theory with Engineering Applications", "Operations Research"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Cyber Security Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_cy, s5, 'RGPV Cyber Security Sem 5 Scheme', 'CY-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_cy, s5, sch_id, 'CY-501', 'OS Internals for Security Support', 'cy-sem5-cy-501', false, null, '[]'::jsonb),
    (b_cy, s5, sch_id, 'CY-502', 'Design and Analysis of Algorithms', 'cy-sem5-cy-502', false, null, '[]'::jsonb),
    (b_cy, s5, sch_id, 'CY-503', 'Departmental Elective', 'cy-sem5-cy-503', true, 'Departmental Elective', '["Biometric Techniques for Security", "Network Security", "Data Security"]'::jsonb),
    (b_cy, s5, sch_id, 'CY-504', 'Open Elective', 'cy-sem5-cy-504', true, 'Open Elective', '["Cyber Law & Intellectual Property Rights", "Internet of Things", "Computer Organization & Architecture"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ECE Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ece, s5, 'RGPV ECE Sem 5 Scheme', 'ECE-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_ece, s5, sch_id, 'EC 501', 'Microprocessor & its Application', 'ece-sem5-ec-501', false, null, '[]'::jsonb),
    (b_ece, s5, sch_id, 'EC 502', 'Digital Communication', 'ece-sem5-ec-502', false, null, '[]'::jsonb),
    (b_ece, s5, sch_id, 'EC 503', 'Departmental Elective', 'ece-sem5-ec-503', true, 'Departmental Elective', '["CNTL", "Mobile Communication", "Advanced Control System"]'::jsonb),
    (b_ece, s5, sch_id, 'EC 504', 'Open Elective', 'ece-sem5-ec-504', true, 'Open Elective', '["EMT (Electro Magnetic Theory)", "Computer System Organisation", "Process Control Instrumentation"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- ECACT Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ecact, s5, 'RGPV ECACT Sem 5 Scheme', 'ECACT-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_ecact, s5, sch_id, 'EA501', 'Digital Signal Processing', 'ecact-sem5-ea501', false, null, '[]'::jsonb),
    (b_ecact, s5, sch_id, 'EA502', 'Electromagnetic Theory and Transmission Lines', 'ecact-sem5-ea502', false, null, '[]'::jsonb),
    (b_ecact, s5, sch_id, 'EA503', 'Departmental Elective', 'ecact-sem5-ea503', true, 'Departmental Elective', '["Wireless and Cellular Communications", "Detection and Estimation Theory", "Microprocessor and Microcontroller"]'::jsonb),
    (b_ecact, s5, sch_id, 'EA504', 'Open Elective', 'ecact-sem5-ea504', true, 'Open Elective', '["Applied Linear Algebra", "Computer System Organization", "VLSI Design"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Electrical Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ee, s5, 'RGPV Electrical Sem 5 Scheme', 'EE-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_ee, s5, sch_id, 'EE 501', 'Electrical Machine-II', 'ee-sem5-ee-501', false, null, '[]'::jsonb),
    (b_ee, s5, sch_id, 'EE 502', 'Power Electronics', 'ee-sem5-ee-502', false, null, '[]'::jsonb),
    (b_ee, s5, sch_id, 'EE 503', 'Departmental Elective-I', 'ee-sem5-ee-503', true, 'Departmental Elective-I', '["Electrical Power Generation & Economy", "Applied Instrumentation", "Electrical Engineering Material"]'::jsonb),
    (b_ee, s5, sch_id, 'EE 504', 'Open Elective-I', 'ee-sem5-ee-504', true, 'Open Elective-I', '["Industrial Electronics", "Signal and System", "Digital Control System"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Mechanical Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_me, s5, 'RGPV Mechanical Sem 5 Scheme', 'ME-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_me, s5, sch_id, 'ME 501', 'I C Engines', 'me-sem5-me-501', false, null, '[]'::jsonb),
    (b_me, s5, sch_id, 'ME 502', 'Mechanical Vibration', 'me-sem5-me-502', false, null, '[]'::jsonb),
    (b_me, s5, sch_id, 'ME 503', 'Departmental Elective', 'me-sem5-me-503', true, 'Departmental Elective', '["Mechatronics", "Dynamics of Machine", "Alternate Automotive Fuels & Emissions"]'::jsonb),
    (b_me, s5, sch_id, 'ME 504', 'Open Elective', 'me-sem5-me-504', true, 'Open Elective', '["Industrial Engineering & Ergonomics", "TQM and SQC", "Finite Element Method"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

  -- Civil Sem 5
  INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label) VALUES (b_ce, s5, 'RGPV Civil Sem 5 Scheme', 'CE-SEM5', 'Standard RGPV Scheme') ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified' RETURNING id INTO sch_id;
  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, is_elective, elective_group, elective_options) VALUES
    (b_ce, s5, sch_id, 'CE-501', 'Fluid Mechanics I', 'ce-sem5-ce-501', false, null, '[]'::jsonb),
    (b_ce, s5, sch_id, 'CE-502', 'Transportation Engg II', 'ce-sem5-ce-502', false, null, '[]'::jsonb),
    (b_ce, s5, sch_id, 'CE-503', 'Departmental Elective', 'ce-sem5-ce-503', true, 'Departmental Elective', '["Structural Analysis-II", "Construction Planning and Management", "Quantity Surveying & Costing", "Marine Construction"]'::jsonb),
    (b_ce, s5, sch_id, 'CE-504', 'Open Elective', 'ce-sem5-ce-504', true, 'Open Elective', '["Urban and Town Planning", "Remote Sensing and GIS", "Renewable Energy Resources", "Entrepreneurship Development and Management"]'::jsonb)
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO NOTHING;

END $$;

COMMIT;

-- Migration 0007: Semester 5 Elective Subject Corrections (All 10 Branches)
-- Idempotent migration: keeps the first two core subjects (*501, *502) in every branch unchanged,
-- preserves all existing subject IDs, codes, question_papers, and contributions,
-- and replaces generic "Departmental Elective" / "Open Elective" labels with exact subject names.

BEGIN;

DO $$
DECLARE
  b_cse UUID; b_aiml UUID; b_aids UUID; b_ds UUID; b_cy UUID;
  b_ece UUID; b_ecact UUID; b_ee UUID; b_me UUID; b_ce UUID;
  s5 UUID;
BEGIN
  SELECT id INTO b_cse   FROM public.branches WHERE code = 'CSE';
  SELECT id INTO b_aiml  FROM public.branches WHERE code = 'AIML';
  SELECT id INTO b_aids  FROM public.branches WHERE code = 'AIDS';
  SELECT id INTO b_ds    FROM public.branches WHERE code = 'DS';
  SELECT id INTO b_cy    FROM public.branches WHERE code = 'CY';
  SELECT id INTO b_ece   FROM public.branches WHERE code = 'ECE';
  SELECT id INTO b_ecact FROM public.branches WHERE code = 'ECACT';
  SELECT id INTO b_ee    FROM public.branches WHERE code = 'EE';
  SELECT id INTO b_me    FROM public.branches WHERE code = 'ME';
  SELECT id INTO b_ce    FROM public.branches WHERE code = 'CE';
  SELECT id INTO s5      FROM public.semesters WHERE semester_number = 5;

  -- CSE
  UPDATE public.subjects SET name = 'Cyber Security', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_cse AND semester_id = s5 AND subject_code = 'CS-503';
  UPDATE public.subjects SET name = 'Internet and Web Technology', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_cse AND semester_id = s5 AND subject_code = 'CS-504';

  -- AI/ML
  UPDATE public.subjects SET name = 'Deep Learning', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_aiml AND semester_id = s5 AND subject_code = 'AL-503';
  UPDATE public.subjects SET name = 'Natural Language Processing', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_aiml AND semester_id = s5 AND subject_code = 'AL-504';

  -- AIDS
  UPDATE public.subjects SET name = 'Internet and Web Technology', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_aids AND semester_id = s5 AND subject_code = 'AD-503';
  UPDATE public.subjects SET name = 'Management Information Systems', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_aids AND semester_id = s5 AND subject_code = 'AD-504';

  -- Data Science (DS)
  UPDATE public.subjects SET name = 'Data Mining & Warehousing', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ds AND semester_id = s5 AND subject_code = 'CD-503';
  UPDATE public.subjects SET name = 'Computer Organization & Architecture (COA)', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ds AND semester_id = s5 AND subject_code = 'CD-504';

  -- Cyber Security (CYS)
  UPDATE public.subjects SET name = 'Network Security', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_cy AND semester_id = s5 AND subject_code = 'CY-503';
  UPDATE public.subjects SET name = 'Cyber Law & Intellectual Property Rights', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_cy AND semester_id = s5 AND subject_code = 'CY-504';

  -- ECE
  UPDATE public.subjects SET name = 'Communication System Design', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ece AND semester_id = s5 AND subject_code = 'EC 503';
  UPDATE public.subjects SET name = 'Transmission Lines', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ece AND semester_id = s5 AND subject_code = 'EC 504';

  -- ECACT
  UPDATE public.subjects SET name = 'Electrical Power & Generation Economy', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ecact AND semester_id = s5 AND subject_code = 'EA503';
  UPDATE public.subjects SET name = 'Electromagnetic Theory', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ecact AND semester_id = s5 AND subject_code = 'EA504';

  -- Electrical Engineering (EE)
  UPDATE public.subjects SET name = 'Electrical Power Generation & Economy', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ee AND semester_id = s5 AND subject_code = 'EE 503';
  UPDATE public.subjects SET name = 'Signal and Systems', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ee AND semester_id = s5 AND subject_code = 'EE 504';

  -- Mechanical Engineering (ME)
  UPDATE public.subjects SET name = 'Dynamics of Machines', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_me AND semester_id = s5 AND subject_code = 'ME 503';
  UPDATE public.subjects SET name = 'Industrial Engineering & Ergonomics', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_me AND semester_id = s5 AND subject_code = 'ME 504';

  -- Civil Engineering (CE)
  UPDATE public.subjects SET name = 'Quantity Surveying & Costing', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ce AND semester_id = s5 AND subject_code = 'CE-503';
  UPDATE public.subjects SET name = 'Urban and Town Planning', is_elective = FALSE, elective_group = NULL, elective_options = '[]'::jsonb
  WHERE branch_id = b_ce AND semester_id = s5 AND subject_code = 'CE-504';
END $$;

COMMIT;

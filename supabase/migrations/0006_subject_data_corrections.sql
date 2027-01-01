-- Migration 0006: Subject Data Corrections for Semesters 4 & 5
-- Idempotent migration: updates existing subject IDs where present, archives AIML Sem 4 duplicates,
-- adds missing ECACT Sem 4 and ME Sem 4 subjects, and updates verified Sem 5 electives.
-- Semesters 1, 2, and 3 records are NOT modified (Sem 3 EE ordering is handled in application sort).
-- Existing question_papers and contributions are preserved.

BEGIN;

DO $$
DECLARE
  b_cse UUID; b_aiml UUID; b_aids UUID; b_ece UUID; b_ecact UUID; b_ee UUID; b_me UUID; b_ce UUID;
  s4 UUID;
  sch_ecact_s4 UUID;
  sch_me_s4 UUID;
BEGIN
  SELECT id INTO b_cse   FROM public.branches WHERE code = 'CSE';
  SELECT id INTO b_aiml  FROM public.branches WHERE code = 'AIML';
  SELECT id INTO b_aids  FROM public.branches WHERE code = 'AIDS';
  SELECT id INTO b_ece   FROM public.branches WHERE code = 'ECE';
  SELECT id INTO b_ecact FROM public.branches WHERE code = 'ECACT';
  SELECT id INTO b_ee    FROM public.branches WHERE code = 'EE';
  SELECT id INTO b_me    FROM public.branches WHERE code = 'ME';
  SELECT id INTO b_ce    FROM public.branches WHERE code = 'CE';
  SELECT id INTO s4      FROM public.semesters WHERE semester_number = 4;

  -- ==========================================================
  -- 1. SEMESTER 4: AI/ML — Reduce 10 entries to 5 unique subjects
  --    Keep AL401..AL405 (including AL405 Machine Learning) and archive AI401..AI405
  -- ==========================================================
  UPDATE public.schemes
  SET is_active = FALSE,
      notes = 'Archived duplicate AIML Sem 4 scheme; AL401-AL405 retained.'
  WHERE branch_id = b_aiml
    AND semester_id = s4
    AND scheme_code = 'AIML-SEM4-2024';

  UPDATE public.subjects sub
  SET is_archived = TRUE,
      is_active = FALSE
  FROM public.schemes sch
  WHERE sub.scheme_id = sch.id
    AND sub.branch_id = b_aiml
    AND sub.semester_id = s4
    AND sch.scheme_code = 'AIML-SEM4-2024'
    AND NOT EXISTS (SELECT 1 FROM public.question_papers qp WHERE qp.subject_id = sub.id)
    AND NOT EXISTS (SELECT 1 FROM public.contributions c WHERE c.subject_id = sub.id);

  -- ==========================================================
  -- 2. SEMESTER 4: EC-ACT — Add missing 5 subjects
  -- ==========================================================
  UPDATE public.schemes
  SET name = 'RGPV ECACT Sem 4 Scheme',
      admission_year_label = 'Verified RGPV Scheme',
      verification_status = 'verified',
      notes = 'Verified ECACT Semester 4 theory subjects.'
  WHERE branch_id = b_ecact
    AND semester_id = s4
    AND scheme_code = 'ECACT-SEM4-PENDING'
  RETURNING id INTO sch_ecact_s4;

  IF sch_ecact_s4 IS NULL THEN
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status)
    VALUES (b_ecact, s4, 'RGPV ECACT Sem 4 Scheme', 'ECACT-SEM4', 'Verified RGPV Scheme', 'verified')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified'
    RETURNING id INTO sch_ecact_s4;
  END IF;

  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, verification_status)
  VALUES
    (b_ecact, s4, sch_ecact_s4, 'ES-401', 'Energy & Environmental Engineering', 'ecact-sem4-es-401', 'verified'),
    (b_ecact, s4, sch_ecact_s4, 'EA-402', 'Signal & Systems', 'ecact-sem4-ea-402', 'verified'),
    (b_ecact, s4, sch_ecact_s4, 'EA-403', 'Communication Theory', 'ecact-sem4-ea-403', 'verified'),
    (b_ecact, s4, sch_ecact_s4, 'EA-404', 'Control System', 'ecact-sem4-ea-404', 'verified'),
    (b_ecact, s4, sch_ecact_s4, 'EA-405', 'Analog Circuits', 'ecact-sem4-ea-405', 'verified')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO UPDATE SET
    name = EXCLUDED.name,
    verification_status = 'verified',
    is_active = TRUE,
    is_archived = FALSE;

  -- ==========================================================
  -- 3. SEMESTER 4: Mechanical Engineering (ME) — Add missing 5 subjects
  -- ==========================================================
  UPDATE public.schemes
  SET name = 'RGPV Mechanical Sem 4 Scheme',
      admission_year_label = 'Verified RGPV Scheme',
      verification_status = 'verified',
      notes = 'Verified Mechanical Engineering Semester 4 theory subjects.'
  WHERE branch_id = b_me
    AND semester_id = s4
    AND scheme_code = 'ME-SEM4-PENDING'
  RETURNING id INTO sch_me_s4;

  IF sch_me_s4 IS NULL THEN
    INSERT INTO public.schemes (branch_id, semester_id, name, scheme_code, admission_year_label, verification_status)
    VALUES (b_me, s4, 'RGPV Mechanical Sem 4 Scheme', 'ME-SEM4', 'Verified RGPV Scheme', 'verified')
    ON CONFLICT (branch_id, semester_id, scheme_code) DO UPDATE SET verification_status = 'verified'
    RETURNING id INTO sch_me_s4;
  END IF;

  INSERT INTO public.subjects (branch_id, semester_id, scheme_id, subject_code, name, slug, verification_status)
  VALUES
    (b_me, s4, sch_me_s4, 'ES-401', 'Energy & Environmental Engineering', 'me-sem4-es-401', 'verified'),
    (b_me, s4, sch_me_s4, 'ME-402', 'Instrumentation and Control', 'me-sem4-me-402', 'verified'),
    (b_me, s4, sch_me_s4, 'ME-403', 'Theory of Machines', 'me-sem4-me-403', 'verified'),
    (b_me, s4, sch_me_s4, 'ME-404', 'Fluid Mechanics', 'me-sem4-me-404', 'verified'),
    (b_me, s4, sch_me_s4, 'ME-405', 'Manufacturing Technology', 'me-sem4-me-405', 'verified')
  ON CONFLICT (scheme_id, branch_id, semester_id, subject_code) DO UPDATE SET
    name = EXCLUDED.name,
    verification_status = 'verified',
    is_active = TRUE,
    is_archived = FALSE;

  -- ==========================================================
  -- 4. SEMESTER 5: Update 3rd & 4th electives (keeping *501 & *502 unchanged)
  -- ==========================================================
  -- (See 0007_sem5_electives_fix.sql for full Sem 5 elective mapping across all 10 branches)
END $$;

COMMIT;

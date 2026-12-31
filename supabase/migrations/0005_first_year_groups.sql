-- Migration 0005: First Year Group A & Group B Subject Mapping
-- Reuses existing public.subjects records, preserves all question_papers & contributions,
-- and archives duplicate Semester 1/2 rows instead of deleting data.

-- 1. Add Group A/B and category code metadata columns to subjects
ALTER TABLE public.subjects
  ADD COLUMN IF NOT EXISTS first_year_group TEXT CHECK (first_year_group IN ('group_a', 'group_b')),
  ADD COLUMN IF NOT EXISTS category_code TEXT;

CREATE INDEX IF NOT EXISTS idx_subjects_first_year_group
  ON public.subjects(first_year_group)
  WHERE first_year_group IS NOT NULL;

-- 2. Canonicalize the 10 First Year subjects (5 Group A + 5 Group B)
DO $$
DECLARE
  mapping RECORD;
  canonical_id UUID;
BEGIN
  FOR mapping IN
    SELECT * FROM (VALUES
      -- Group A
      ('BT-1001', 'BT101', 'BSC-1', 'Engineering Chemistry', 'group_a'),
      ('BT-1002', 'BT102', 'BSC-2', 'Mathematics-I', 'group_a'),
      ('BT-1003', 'BT103', 'HSMC-1', 'English for Communication', 'group_a'),
      ('BT-1004', 'BT104', 'ESC-1', 'Basic Electrical & Electronics Engineering', 'group_a'),
      ('BT-1005', 'BT105', 'ESC-2', 'Engineering Graphics', 'group_a'),
      -- Group B
      ('BT-2001', 'BT201', 'BSC-3', 'Engineering Physics', 'group_b'),
      ('BT-2002', 'BT202', 'BSC-4', 'Mathematics-II', 'group_b'),
      ('BT-2003', 'BT203', 'ESC-4', 'Basic Mechanical Engineering', 'group_b'),
      ('BT-2004', 'BT204', 'ESC-5', 'Basic Civil Engineering & Mechanics', 'group_b'),
      ('BT-2005', 'BT205', 'ESC-6', 'Basic Computer Engineering', 'group_b')
    ) AS t(old_code, new_code, cat_code, new_name, grp)
  LOOP
    -- Pick the canonical row (prefer one that already has question_papers or contributions, else first active)
    SELECT s.id INTO canonical_id
    FROM public.subjects s
    JOIN public.semesters sem ON sem.id = s.semester_id
    WHERE sem.semester_number IN (1, 2)
      AND s.subject_code IN (mapping.old_code, mapping.new_code)
    ORDER BY
      (EXISTS (SELECT 1 FROM public.question_papers qp WHERE qp.subject_id = s.id)) DESC,
      (EXISTS (SELECT 1 FROM public.contributions c WHERE c.subject_id = s.id)) DESC,
      sem.semester_number ASC,
      s.created_at ASC
    LIMIT 1;

    IF canonical_id IS NOT NULL THEN
      -- Re-point any question_papers from duplicate Sem 1/2 rows to canonical_id
      UPDATE public.question_papers qp
      SET subject_id = canonical_id
      FROM public.subjects dup
      JOIN public.semesters sem ON sem.id = dup.semester_id
      WHERE qp.subject_id = dup.id
        AND dup.id <> canonical_id
        AND sem.semester_number IN (1, 2)
        AND dup.subject_code IN (mapping.old_code, mapping.new_code);

      -- Re-point any contributions from duplicate Sem 1/2 rows to canonical_id
      UPDATE public.contributions c
      SET subject_id = canonical_id
      FROM public.subjects dup
      JOIN public.semesters sem ON sem.id = dup.semester_id
      WHERE c.subject_id = dup.id
        AND dup.id <> canonical_id
        AND sem.semester_number IN (1, 2)
        AND dup.subject_code IN (mapping.old_code, mapping.new_code);

      -- Update canonical subject with official First Year code, category, name, and group
      UPDATE public.subjects
      SET subject_code = mapping.new_code,
          category_code = mapping.cat_code,
          name = mapping.new_name,
          first_year_group = mapping.grp,
          is_active = TRUE,
          is_archived = FALSE
      WHERE id = canonical_id;

      -- Archive duplicate Sem 1/2 rows (preserving records safely without deletion)
      UPDATE public.subjects dup
      SET is_archived = TRUE,
          is_active = FALSE
      FROM public.semesters sem
      WHERE dup.semester_id = sem.id
        AND dup.id <> canonical_id
        AND sem.semester_number IN (1, 2)
        AND dup.subject_code IN (mapping.old_code, mapping.new_code);
    END IF;
  END LOOP;
END $$;

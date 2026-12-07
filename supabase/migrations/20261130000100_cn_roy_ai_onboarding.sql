
-- ============================================================
-- CN ROY AI
-- Migration 001: Student onboarding and subject selection
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Student enrollment and preferences
-- ------------------------------------------------------------

CREATE TABLE public.ai_student_enrollments (
    student_id UUID PRIMARY KEY
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    degree TEXT NOT NULL
        CHECK (degree IN ('ds', 'mg')),

    current_term TEXT NOT NULL
        CHECK (current_term IN ('foundation_1', 'foundation_2')),

    teaching_style TEXT NOT NULL DEFAULT 'interactive'
        CHECK (teaching_style IN ('interactive', 'chapter')),

    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 2. Student-selected subjects
-- ------------------------------------------------------------

CREATE TABLE public.ai_student_subjects (
    student_id UUID NOT NULL
        REFERENCES public.ai_student_enrollments(student_id)
        ON DELETE CASCADE,

    subject_id UUID NOT NULL
        REFERENCES public.study_subjects(id)
        ON DELETE RESTRICT,

    selected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (student_id, subject_id)
);

CREATE INDEX idx_ai_student_subjects_subject
    ON public.ai_student_subjects(subject_id);

-- ------------------------------------------------------------
-- 3. Validate selected subject against enrollment
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.ai_validate_student_subject()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    enrolled_degree TEXT;
    enrolled_term TEXT;
    subject_degree TEXT;
    subject_term TEXT;
BEGIN
    SELECT degree, current_term
    INTO enrolled_degree, enrolled_term
    FROM public.ai_student_enrollments
    WHERE student_id = NEW.student_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student enrollment does not exist.';
    END IF;

    SELECT degree, term
    INTO subject_degree, subject_term
    FROM public.study_subjects
    WHERE id = NEW.subject_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Selected subject does not exist.';
    END IF;

    IF subject_degree <> enrolled_degree
       OR subject_term <> enrolled_term THEN
        RAISE EXCEPTION
            'Selected subject must belong to the student degree and current term.';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ai_validate_student_subject
BEFORE INSERT OR UPDATE
ON public.ai_student_subjects
FOR EACH ROW
EXECUTE FUNCTION public.ai_validate_student_subject();

-- ------------------------------------------------------------
-- 4. Prevent incompatible enrollment changes
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.ai_validate_enrollment_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    IF NEW.degree IS DISTINCT FROM OLD.degree
       OR NEW.current_term IS DISTINCT FROM OLD.current_term THEN

        IF EXISTS (
            SELECT 1
            FROM public.ai_student_subjects ss
            JOIN public.study_subjects s
              ON s.id = ss.subject_id
            WHERE ss.student_id = NEW.student_id
              AND (
                  s.degree <> NEW.degree
                  OR s.term <> NEW.current_term
              )
        ) THEN
            RAISE EXCEPTION
                'Remove incompatible selected subjects before changing degree or term.';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ai_validate_enrollment_change
BEFORE UPDATE
ON public.ai_student_enrollments
FOR EACH ROW
EXECUTE FUNCTION public.ai_validate_enrollment_change();

-- ------------------------------------------------------------
-- 5. Automatically update updated_at
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.ai_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ai_enrollment_updated_at
BEFORE UPDATE
ON public.ai_student_enrollments
FOR EACH ROW
EXECUTE FUNCTION public.ai_set_updated_at();

-- ------------------------------------------------------------
-- 6. Enable Row Level Security
-- ------------------------------------------------------------

ALTER TABLE public.ai_student_enrollments
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ai_student_subjects
    ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- 7. Enrollment policies
-- ------------------------------------------------------------

CREATE POLICY "Students read own AI enrollment"
ON public.ai_student_enrollments
FOR SELECT
TO authenticated
USING (student_id = (SELECT auth.uid()));

CREATE POLICY "Students create own AI enrollment"
ON public.ai_student_enrollments
FOR INSERT
TO authenticated
WITH CHECK (student_id = (SELECT auth.uid()));

CREATE POLICY "Students update own AI enrollment"
ON public.ai_student_enrollments
FOR UPDATE
TO authenticated
USING (student_id = (SELECT auth.uid()))
WITH CHECK (student_id = (SELECT auth.uid()));

CREATE POLICY "Admins read AI enrollments"
ON public.ai_student_enrollments
FOR SELECT
TO authenticated
USING ((SELECT public.is_admin()));

-- ------------------------------------------------------------
-- 8. Selected-subject policies
-- ------------------------------------------------------------

CREATE POLICY "Students read own AI subjects"
ON public.ai_student_subjects
FOR SELECT
TO authenticated
USING (student_id = (SELECT auth.uid()));

CREATE POLICY "Students add own AI subjects"
ON public.ai_student_subjects
FOR INSERT
TO authenticated
WITH CHECK (student_id = (SELECT auth.uid()));

CREATE POLICY "Students remove own AI subjects"
ON public.ai_student_subjects
FOR DELETE
TO authenticated
USING (student_id = (SELECT auth.uid()));

CREATE POLICY "Admins read AI student subjects"
ON public.ai_student_subjects
FOR SELECT
TO authenticated
USING ((SELECT public.is_admin()));

-- ------------------------------------------------------------
-- 9. Grants
-- ------------------------------------------------------------

GRANT SELECT, INSERT, UPDATE
ON public.ai_student_enrollments
TO authenticated;

GRANT SELECT, INSERT, DELETE
ON public.ai_student_subjects
TO authenticated;

COMMIT;

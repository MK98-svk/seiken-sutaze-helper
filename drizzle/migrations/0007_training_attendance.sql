ALTER TABLE public.members ADD COLUMN in_attendance boolean NOT NULL DEFAULT false;
UPDATE public.members SET in_attendance = true WHERE is_competitor;

CREATE TABLE public.training_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_id uuid NOT NULL REFERENCES public.club_trainings(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  marked_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (training_id, member_id)
);
CREATE INDEX training_attendance_member_id_idx ON public.training_attendance (member_id);

GRANT SELECT, INSERT, DELETE ON public.training_attendance TO authenticated;
GRANT ALL ON public.training_attendance TO service_role;

ALTER TABLE public.training_attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff and owner read attendance" ON public.training_attendance
  FOR SELECT TO authenticated
  USING (
    (select private.has_role((select auth.uid()), 'admin'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'coach'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'trainer'::public.app_role))
    OR member_id IN (SELECT m.id FROM public.members m WHERE m.user_id = (select auth.uid()))
  );

CREATE POLICY "Staff mark attendance" ON public.training_attendance
  FOR INSERT TO authenticated
  WITH CHECK (
    (select private.has_role((select auth.uid()), 'admin'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'coach'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'trainer'::public.app_role))
  );

CREATE POLICY "Staff unmark attendance" ON public.training_attendance
  FOR DELETE TO authenticated
  USING (
    (select private.has_role((select auth.uid()), 'admin'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'coach'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'trainer'::public.app_role))
  );
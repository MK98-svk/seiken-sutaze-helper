DROP POLICY "Members can check in themselves during training" ON public.training_attendance;
CREATE POLICY "Members can check in themselves during training"
ON public.training_attendance
FOR INSERT
TO authenticated
WITH CHECK (
  marked_by = (select auth.uid())
  AND member_id IN (
    SELECT m.id FROM public.members m
    WHERE m.user_id = (select auth.uid()) AND m.in_attendance
  )
  AND EXISTS (
    SELECT 1 FROM public.club_trainings t
    WHERE t.id = training_attendance.training_id
      AND t.trenujeme
      AND now() >= ((t.datum + t.cas_od) AT TIME ZONE 'Europe/Bratislava')
      AND now() <= ((t.datum + t.cas_do) AT TIME ZONE 'Europe/Bratislava') + interval '10 minutes'
  )
);
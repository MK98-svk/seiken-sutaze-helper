DROP POLICY "Anyone can read entries" ON public.competition_entries;
CREATE POLICY "Owner and admin can read entries" ON public.competition_entries
  FOR SELECT TO authenticated
  USING (profile_id = (select auth.uid()) OR (select private.has_role((select auth.uid()), 'admin'::public.app_role)));
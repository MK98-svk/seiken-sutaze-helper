DROP POLICY "Authenticated can read members" ON public.members;

CREATE POLICY "Owner and staff can read members" ON public.members
  FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR (select private.has_role((select auth.uid()), 'admin'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'coach'::public.app_role))
    OR (select private.has_role((select auth.uid()), 'trainer'::public.app_role))
  );

CREATE INDEX IF NOT EXISTS members_user_id_idx ON public.members (user_id);

CREATE OR REPLACE FUNCTION public.members_directory()
RETURNS TABLE (
  id uuid, meno text, priezvisko text, stupen text, pohlavie text,
  kata boolean, kobudo boolean, kumite boolean,
  zlato integer, striebro integer, bronz integer,
  is_competitor boolean, is_trainee boolean, vek integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT m.id, m.meno, m.priezvisko, m.stupen, m.pohlavie,
         m.kata, m.kobudo, m.kumite, m.zlato, m.striebro, m.bronz,
         m.is_competitor, m.is_trainee,
         CASE WHEN m.datum_narodenia IS NULL THEN NULL
              ELSE extract(year FROM age(current_date, m.datum_narodenia))::integer END
  FROM public.members m
  WHERE (select auth.uid()) IS NOT NULL
  ORDER BY m.priezvisko, m.id
$$;

REVOKE EXECUTE ON FUNCTION public.members_directory() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.members_directory() TO authenticated, service_role;

DROP POLICY "Authenticated can read all profiles" ON public.profiles;

CREATE POLICY "Owner and admin can read profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (select auth.uid())
    OR (select private.has_role((select auth.uid()), 'admin'::public.app_role))
  );
CREATE OR REPLACE FUNCTION public.get_membership_invite(_membership_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
DECLARE
  invite text;
  caller uuid := auth.uid();
BEGIN
  IF caller IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT m.discord_invite_url
  INTO invite
  FROM public.memberships m
  WHERE m.id = _membership_id
    AND (
      m.owner_id = caller
      OR EXISTS (
        SELECT 1 FROM public.members mem
        WHERE mem.membership_id = m.id AND mem.user_id = caller
      )
    );

  RETURN invite;
END;
$function$;
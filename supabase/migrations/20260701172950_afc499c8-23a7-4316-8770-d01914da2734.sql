
-- Hide discord_invite_url from public SELECTs by revoking column-level SELECT.
REVOKE SELECT (discord_invite_url) ON public.memberships FROM anon, authenticated;

-- Keep authenticated able to write it (owners still create/edit memberships; RLS scopes to owner).
GRANT INSERT (discord_invite_url), UPDATE (discord_invite_url) ON public.memberships TO authenticated;

-- Controlled accessor: returns the invite URL only for the owner or a joined member.
CREATE OR REPLACE FUNCTION public.get_membership_invite(_membership_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

-- Lock down execution: only signed-in users may call it (function still enforces membership check).
REVOKE EXECUTE ON FUNCTION public.get_membership_invite(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_membership_invite(uuid) TO authenticated;

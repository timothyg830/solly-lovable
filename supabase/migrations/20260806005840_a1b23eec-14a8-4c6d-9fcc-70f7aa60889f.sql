-- 1. Private invite storage
CREATE TABLE public.membership_invites (
  membership_id uuid PRIMARY KEY REFERENCES public.memberships(id) ON DELETE CASCADE,
  invite_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.membership_invites TO authenticated;
GRANT ALL ON public.membership_invites TO service_role;

ALTER TABLE public.membership_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their invite"
  ON public.membership_invites FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.memberships m WHERE m.id = membership_invites.membership_id AND m.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.memberships m WHERE m.id = membership_invites.membership_id AND m.owner_id = auth.uid()));

CREATE POLICY "Joined members can view the invite"
  ON public.membership_invites FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.members mem WHERE mem.membership_id = membership_invites.membership_id AND mem.user_id = auth.uid()));

-- URL validation (https + discord domains only)
CREATE OR REPLACE FUNCTION public.validate_invite_url()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.invite_url IS NOT NULL AND btrim(NEW.invite_url) <> '' THEN
    NEW.invite_url := btrim(NEW.invite_url);
    IF NEW.invite_url !~* '^https://(www\.)?(discord\.gg|discord\.com|discordapp\.com)/[A-Za-z0-9/_%\-\?=&\.]*$' THEN
      RAISE EXCEPTION 'Invite link must be a valid https Discord URL';
    END IF;
  ELSE
    NEW.invite_url := NULL;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_invite_url() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER validate_invite_url_trigger
BEFORE INSERT OR UPDATE ON public.membership_invites
FOR EACH ROW EXECUTE FUNCTION public.validate_invite_url();

-- migrate existing values that are valid https discord links
INSERT INTO public.membership_invites (membership_id, invite_url)
SELECT id, discord_invite_url FROM public.memberships
WHERE discord_invite_url IS NOT NULL
  AND discord_invite_url ~* '^https://(www\.)?(discord\.gg|discord\.com|discordapp\.com)/[A-Za-z0-9/_%\-\?=&\.]*$';

ALTER TABLE public.memberships DROP COLUMN discord_invite_url;
DROP FUNCTION IF EXISTS public.get_membership_invite(uuid);

-- 2. Paid tiers cannot be self-granted
DROP POLICY IF EXISTS "Users can join" ON public.members;
CREATE POLICY "Users can join free tiers"
  ON public.members FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.tiers t
      WHERE t.id = members.tier_id
        AND t.membership_id = members.membership_id
        AND t.price_cents = 0
    )
  );

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS stripe_customer_id text;

CREATE INDEX IF NOT EXISTS members_stripe_subscription_id_idx ON public.members (stripe_subscription_id);

-- 3. Feature request status is staff-only
REVOKE UPDATE ON public.feature_requests FROM authenticated;
GRANT UPDATE (title, description) ON public.feature_requests TO authenticated;

-- 4. Public fundraiser stats via a view instead of a SECURITY DEFINER function
DROP FUNCTION IF EXISTS public.fundraiser_public_stats();

CREATE VIEW public.fundraiser_public_stats
WITH (security_invoker = false) AS
  SELECT b.fundraiser_id,
         COALESCE(SUM(b.amount_cents), 0)::bigint AS raised_cents,
         COUNT(*)::bigint AS backer_count
  FROM public.fundraiser_backers b
  JOIN public.fundraisers f ON f.id = b.fundraiser_id AND f.is_published = true
  GROUP BY b.fundraiser_id;

GRANT SELECT ON public.fundraiser_public_stats TO anon, authenticated;
GRANT SELECT ON public.fundraiser_public_stats TO service_role;

-- 5. Internal trigger functions are not callable through the API
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_fundraiser_dates() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_membership_dates() FROM PUBLIC, anon, authenticated;
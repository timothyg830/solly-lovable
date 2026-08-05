ALTER TABLE public.memberships
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

CREATE TABLE public.fundraisers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  tagline text,
  description text,
  category text,
  goal_cents integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'usd',
  cover_url text,
  launch_at timestamptz,
  ends_at timestamptz,
  is_published boolean NOT NULL DEFAULT false,
  stripe_account_id text,
  business_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.fundraisers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fundraisers TO authenticated;
GRANT ALL ON public.fundraisers TO service_role;
ALTER TABLE public.fundraisers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published fundraisers are viewable by everyone"
  ON public.fundraisers FOR SELECT USING (is_published = true);
CREATE POLICY "Owners can view their own fundraisers"
  ON public.fundraisers FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "Owners can create fundraisers"
  ON public.fundraisers FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their fundraisers"
  ON public.fundraisers FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their fundraisers"
  ON public.fundraisers FOR DELETE TO authenticated USING (auth.uid() = owner_id);

CREATE OR REPLACE FUNCTION public.validate_fundraiser_dates()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.ends_at IS NOT NULL AND NEW.launch_at IS NOT NULL AND NEW.ends_at <= NEW.launch_at THEN
    RAISE EXCEPTION 'End date must be after the launch date';
  END IF;
  IF NEW.is_published AND (NEW.stripe_account_id IS NULL OR btrim(NEW.stripe_account_id) = '' OR NEW.business_name IS NULL OR btrim(NEW.business_name) = '') THEN
    RAISE EXCEPTION 'Connect a Stripe account and business details before publishing a fundraiser';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_fundraiser_dates() FROM anon, authenticated;

CREATE TRIGGER validate_fundraiser_dates_trigger
  BEFORE INSERT OR UPDATE ON public.fundraisers
  FOR EACH ROW EXECUTE FUNCTION public.validate_fundraiser_dates();

CREATE TABLE public.fundraiser_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fundraiser_id uuid NOT NULL REFERENCES public.fundraisers(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  amount_cents integer NOT NULL DEFAULT 0,
  claim_limit integer,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.fundraiser_rewards TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fundraiser_rewards TO authenticated;
GRANT ALL ON public.fundraiser_rewards TO service_role;
ALTER TABLE public.fundraiser_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Rewards of published fundraisers are viewable by everyone"
  ON public.fundraiser_rewards FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.fundraisers f WHERE f.id = fundraiser_rewards.fundraiser_id AND f.is_published = true));
CREATE POLICY "Owners can manage their rewards"
  ON public.fundraiser_rewards FOR ALL TO authenticated USING (EXISTS (
    SELECT 1 FROM public.fundraisers f WHERE f.id = fundraiser_rewards.fundraiser_id AND f.owner_id = auth.uid()))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.fundraisers f WHERE f.id = fundraiser_rewards.fundraiser_id AND f.owner_id = auth.uid()));

CREATE TABLE public.fundraiser_backers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fundraiser_id uuid NOT NULL REFERENCES public.fundraisers(id) ON DELETE CASCADE,
  reward_id uuid REFERENCES public.fundraiser_rewards(id) ON DELETE SET NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL DEFAULT 0,
  stripe_session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.fundraiser_backers TO authenticated;
GRANT ALL ON public.fundraiser_backers TO service_role;
ALTER TABLE public.fundraiser_backers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Backers can view their own pledges"
  ON public.fundraiser_backers FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Owners can view pledges to their fundraiser"
  ON public.fundraiser_backers FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.fundraisers f WHERE f.id = fundraiser_backers.fundraiser_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users can back a fundraiser"
  ON public.fundraiser_backers FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_fundraisers_published ON public.fundraisers (is_published, created_at DESC);
CREATE INDEX idx_fundraiser_rewards_fundraiser ON public.fundraiser_rewards (fundraiser_id, sort_order);
CREATE INDEX idx_fundraiser_backers_fundraiser ON public.fundraiser_backers (fundraiser_id);
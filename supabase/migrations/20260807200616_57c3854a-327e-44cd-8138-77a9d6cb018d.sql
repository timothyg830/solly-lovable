-- 1) feature_requests.status tamper-proofing (column privilege + trigger)
REVOKE UPDATE ON public.feature_requests FROM authenticated, anon;
GRANT UPDATE (title, description) ON public.feature_requests TO authenticated;

CREATE OR REPLACE FUNCTION public.prevent_feature_request_status_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND current_user IS DISTINCT FROM 'service_role'
     AND auth.role() IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Feature request status can only be changed by staff';
  END IF;
  -- users may not reassign ownership either
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Feature request owner cannot be changed';
  END IF;
  RETURN NEW;
END;
$$;

-- 2) members: block self-granting paid access (defense in depth via trigger)
CREATE OR REPLACE FUNCTION public.enforce_free_tier_self_join()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  tier_price integer;
  tier_membership uuid;
BEGIN
  IF auth.role() = 'service_role' OR current_user = 'service_role' THEN
    RETURN NEW;
  END IF;

  SELECT t.price_cents, t.membership_id INTO tier_price, tier_membership
  FROM public.tiers t WHERE t.id = NEW.tier_id;

  IF tier_membership IS NULL OR tier_membership IS DISTINCT FROM NEW.membership_id THEN
    RAISE EXCEPTION 'Tier does not belong to this membership';
  END IF;

  IF COALESCE(tier_price, 1) <> 0 THEN
    RAISE EXCEPTION 'Paid tiers require a verified payment';
  END IF;

  IF NEW.stripe_subscription_id IS NOT NULL OR NEW.stripe_customer_id IS NOT NULL THEN
    RAISE EXCEPTION 'Payment identifiers cannot be set directly';
  END IF;

  IF NEW.user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Members can only join for themselves';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_free_tier_self_join_trigger ON public.members;
CREATE TRIGGER enforce_free_tier_self_join_trigger
BEFORE INSERT ON public.members
FOR EACH ROW EXECUTE FUNCTION public.enforce_free_tier_self_join();

REVOKE UPDATE ON public.members FROM authenticated, anon;

-- 3) fundraiser_backers: no client-side inserts at all
REVOKE INSERT, UPDATE, DELETE ON public.fundraiser_backers FROM authenticated, anon;
DROP POLICY IF EXISTS "Users can insert their own pledges" ON public.fundraiser_backers;
DROP POLICY IF EXISTS "Backers can create pledges" ON public.fundraiser_backers;

CREATE OR REPLACE FUNCTION public.block_client_backer_writes()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND current_user IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Pledges can only be recorded after a verified payment';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS block_client_backer_writes_trigger ON public.fundraiser_backers;
CREATE TRIGGER block_client_backer_writes_trigger
BEFORE INSERT OR UPDATE OR DELETE ON public.fundraiser_backers
FOR EACH ROW EXECUTE FUNCTION public.block_client_backer_writes();

REVOKE ALL ON FUNCTION public.enforce_free_tier_self_join() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.block_client_backer_writes() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_feature_request_status_change() FROM public, anon, authenticated;

GRANT ALL ON public.fundraiser_backers TO service_role;
GRANT ALL ON public.members TO service_role;
GRANT ALL ON public.feature_requests TO service_role;
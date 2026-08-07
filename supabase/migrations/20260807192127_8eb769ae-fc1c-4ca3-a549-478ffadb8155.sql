-- 1) Prevent non-privileged users from changing feature request status
CREATE OR REPLACE FUNCTION public.prevent_feature_request_status_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND current_setting('role', true) IS DISTINCT FROM 'service_role' AND auth.role() IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Feature request status can only be changed by staff';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_feature_request_status_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS prevent_feature_request_status_change_trigger ON public.feature_requests;
CREATE TRIGGER prevent_feature_request_status_change_trigger
BEFORE UPDATE ON public.feature_requests
FOR EACH ROW EXECUTE FUNCTION public.prevent_feature_request_status_change();

-- 2) Remove direct client inserts into fundraiser_backers (server-only after Stripe confirmation)
DROP POLICY IF EXISTS "Users can back a fundraiser" ON public.fundraiser_backers;
REVOKE INSERT ON public.fundraiser_backers FROM anon, authenticated;
GRANT ALL ON public.fundraiser_backers TO service_role;

-- 3) Members: free tiers only, and no fabricated Stripe identifiers
DROP POLICY IF EXISTS "Users can join free tiers" ON public.members;
CREATE POLICY "Users can join free tiers"
ON public.members
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND stripe_subscription_id IS NULL
  AND stripe_customer_id IS NULL
  AND EXISTS (
    SELECT 1 FROM public.tiers t
    WHERE t.id = members.tier_id
      AND t.membership_id = members.membership_id
      AND t.price_cents = 0
  )
);
GRANT ALL ON public.members TO service_role;
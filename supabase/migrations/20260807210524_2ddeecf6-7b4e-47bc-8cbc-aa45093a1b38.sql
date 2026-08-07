-- Not-signed-in visitors never satisfy these policies; remove the grants entirely.
REVOKE INSERT ON public.feature_requests FROM anon;
REVOKE INSERT ON public.members FROM anon;

-- Defense in depth: also enforce the free-tier / no-payment-identifier rule on updates.
DROP TRIGGER IF EXISTS enforce_free_tier_self_join_update_trigger ON public.members;
CREATE TRIGGER enforce_free_tier_self_join_update_trigger
BEFORE UPDATE ON public.members
FOR EACH ROW EXECUTE FUNCTION public.enforce_free_tier_self_join();

-- Defense in depth: block direct inserts of feature requests with a preset roadmap status.
CREATE OR REPLACE FUNCTION public.enforce_feature_request_insert_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IS DISTINCT FROM 'service_role'
     AND auth.role() IS DISTINCT FROM 'service_role' THEN
    NEW.status := 'under_review'::public.feature_request_status;
    IF NEW.user_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Feature requests can only be created for yourself';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS enforce_feature_request_insert_status_trigger ON public.feature_requests;
CREATE TRIGGER enforce_feature_request_insert_status_trigger
BEFORE INSERT ON public.feature_requests
FOR EACH ROW EXECUTE FUNCTION public.enforce_feature_request_insert_status();
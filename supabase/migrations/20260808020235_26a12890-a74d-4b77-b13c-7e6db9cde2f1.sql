ALTER TABLE public.memberships
  ADD COLUMN IF NOT EXISTS stripe_account_id text,
  ADD COLUMN IF NOT EXISTS business_name text;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS display_name text,
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS onboarded_at timestamp with time zone;

CREATE OR REPLACE FUNCTION public.validate_membership_dates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.ends_at IS NOT NULL AND NEW.launch_at IS NOT NULL AND NEW.ends_at <= NEW.launch_at THEN
    RAISE EXCEPTION 'End date must be after the launch date';
  END IF;
  IF NEW.stripe_account_id IS NOT NULL AND btrim(NEW.stripe_account_id) = '' THEN
    NEW.stripe_account_id := NULL;
  END IF;
  IF NEW.stripe_account_id IS NOT NULL AND NEW.stripe_account_id !~ '^acct_[A-Za-z0-9]+$' THEN
    RAISE EXCEPTION 'Stripe account ID must look like acct_XXXXXXXX';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;
ALTER TABLE public.memberships
  ADD COLUMN launch_at timestamp with time zone,
  ADD COLUMN ends_at timestamp with time zone;

CREATE OR REPLACE FUNCTION public.validate_membership_dates()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.ends_at IS NOT NULL AND NEW.launch_at IS NOT NULL AND NEW.ends_at <= NEW.launch_at THEN
    RAISE EXCEPTION 'End date must be after the launch date';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_membership_dates_trigger
BEFORE INSERT OR UPDATE ON public.memberships
FOR EACH ROW EXECUTE FUNCTION public.validate_membership_dates();
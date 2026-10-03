ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS banner_url text;

CREATE OR REPLACE FUNCTION public.enforce_banner_plan()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.banner_url IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.banner_url IS DISTINCT FROM OLD.banner_url)
     AND auth.role() IS DISTINCT FROM 'service_role'
     AND NOT EXISTS (SELECT 1 FROM public.credit_accounts c WHERE c.user_id = NEW.id AND c.plan IN ('stripe_1000','stripe_5000')) THEN
    RAISE EXCEPTION 'Custom banners need Solly Stripe 1000';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER enforce_banner_plan BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_banner_plan();
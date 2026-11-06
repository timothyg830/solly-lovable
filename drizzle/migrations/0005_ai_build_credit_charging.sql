ALTER TABLE public.ai_membership_builds ADD COLUMN credit_cost integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.charge_ai_build_credit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  today date := (now() AT TIME ZONE 'UTC')::date;
  remaining integer;
BEGIN
  INSERT INTO public.credit_accounts (user_id, credits, daily_allowance, plan, last_refresh_on)
  VALUES (NEW.user_id, 5, 5, 'free', today)
  ON CONFLICT (user_id) DO NOTHING;

  UPDATE public.credit_accounts
  SET credits = (CASE WHEN last_refresh_on < today THEN daily_allowance ELSE credits END) - 1,
      last_refresh_on = today,
      updated_at = now()
  WHERE user_id = NEW.user_id
    AND (CASE WHEN last_refresh_on < today THEN daily_allowance ELSE credits END) >= 1
  RETURNING credits INTO remaining;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'You are out of credits for today. AI builds cost 1 Solly credit.' USING ERRCODE = 'P0001';
  END IF;
  NEW.credit_cost := 1;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.charge_ai_build_credit() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER charge_ai_build_credit BEFORE INSERT ON public.ai_membership_builds
FOR EACH ROW EXECUTE FUNCTION public.charge_ai_build_credit();

CREATE OR REPLACE FUNCTION public.refund_failed_ai_build_credit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'failed' AND OLD.status <> 'failed' AND OLD.credit_cost > 0 THEN
    UPDATE public.credit_accounts
    SET credits = credits + OLD.credit_cost, updated_at = now()
    WHERE user_id = OLD.user_id
      AND last_refresh_on = (OLD.created_at AT TIME ZONE 'UTC')::date;
    NEW.credit_cost := 0;
  ELSE
    NEW.credit_cost := OLD.credit_cost;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.refund_failed_ai_build_credit() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER refund_failed_ai_build_credit BEFORE UPDATE ON public.ai_membership_builds
FOR EACH ROW EXECUTE FUNCTION public.refund_failed_ai_build_credit();
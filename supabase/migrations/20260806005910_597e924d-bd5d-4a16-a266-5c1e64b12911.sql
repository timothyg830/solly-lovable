DROP VIEW IF EXISTS public.fundraiser_public_stats;

ALTER TABLE public.fundraisers
  ADD COLUMN IF NOT EXISTS raised_cents bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS backer_count bigint NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.sync_fundraiser_totals()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  fid uuid := COALESCE(NEW.fundraiser_id, OLD.fundraiser_id);
BEGIN
  UPDATE public.fundraisers f
  SET raised_cents = COALESCE(s.total, 0),
      backer_count = COALESCE(s.cnt, 0)
  FROM (
    SELECT COALESCE(SUM(amount_cents), 0)::bigint AS total, COUNT(*)::bigint AS cnt
    FROM public.fundraiser_backers WHERE fundraiser_id = fid
  ) s
  WHERE f.id = fid;
  RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sync_fundraiser_totals() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS sync_fundraiser_totals_trigger ON public.fundraiser_backers;
CREATE TRIGGER sync_fundraiser_totals_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.fundraiser_backers
FOR EACH ROW EXECUTE FUNCTION public.sync_fundraiser_totals();

UPDATE public.fundraisers f
SET raised_cents = COALESCE(s.total, 0), backer_count = COALESCE(s.cnt, 0)
FROM (
  SELECT fundraiser_id, COALESCE(SUM(amount_cents), 0)::bigint AS total, COUNT(*)::bigint AS cnt
  FROM public.fundraiser_backers GROUP BY fundraiser_id
) s
WHERE f.id = s.fundraiser_id;
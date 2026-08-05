CREATE OR REPLACE FUNCTION public.fundraiser_public_stats()
RETURNS TABLE (fundraiser_id uuid, raised_cents bigint, backer_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.fundraiser_id,
         COALESCE(SUM(b.amount_cents), 0)::bigint,
         COUNT(*)::bigint
  FROM public.fundraiser_backers b
  JOIN public.fundraisers f ON f.id = b.fundraiser_id AND f.is_published = true
  GROUP BY b.fundraiser_id
$$;

REVOKE ALL ON FUNCTION public.fundraiser_public_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fundraiser_public_stats() TO anon, authenticated;
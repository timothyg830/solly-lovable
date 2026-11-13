DROP POLICY IF EXISTS "Feature requests are viewable by signed-in users" ON public.feature_requests;
CREATE POLICY "Users can view their own feature requests" ON public.feature_requests FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Votes are viewable by signed-in users" ON public.feature_request_votes;
CREATE POLICY "Users can view their own votes" ON public.feature_request_votes FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.list_feature_requests()
RETURNS TABLE (id uuid, title text, description text, status public.feature_request_status, created_at timestamptz, is_mine boolean, vote_count bigint, voted_by_me boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.title, r.description, r.status, r.created_at,
         r.user_id = auth.uid(),
         (SELECT count(*) FROM public.feature_request_votes v WHERE v.request_id = r.id),
         EXISTS (SELECT 1 FROM public.feature_request_votes v WHERE v.request_id = r.id AND v.user_id = auth.uid())
  FROM public.feature_requests r
  WHERE auth.uid() IS NOT NULL
  ORDER BY r.created_at DESC
$$;
REVOKE EXECUTE ON FUNCTION public.list_feature_requests() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_feature_requests() TO authenticated;
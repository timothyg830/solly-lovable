-- 1) Hide requester / voter identities from anonymous visitors
DROP POLICY IF EXISTS "Feature requests are viewable by everyone" ON public.feature_requests;
CREATE POLICY "Feature requests are viewable by signed-in users"
ON public.feature_requests FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Votes are viewable by everyone" ON public.feature_request_votes;
CREATE POLICY "Votes are viewable by signed-in users"
ON public.feature_request_votes FOR SELECT TO authenticated USING (true);

REVOKE ALL ON public.feature_requests FROM anon;
REVOKE ALL ON public.feature_request_votes FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.feature_requests TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.feature_request_votes TO authenticated;
GRANT ALL ON public.feature_requests TO service_role;
GRANT ALL ON public.feature_request_votes TO service_role;

-- 2) Status column can never be written by client roles
REVOKE UPDATE (status) ON public.feature_requests FROM authenticated;
REVOKE INSERT (status) ON public.feature_requests FROM authenticated;

-- 3) Fundraiser pledges: backend-only writes
REVOKE INSERT, UPDATE, DELETE ON public.fundraiser_backers FROM anon, authenticated;
REVOKE ALL ON public.fundraiser_backers FROM anon;
GRANT SELECT ON public.fundraiser_backers TO authenticated;
GRANT ALL ON public.fundraiser_backers TO service_role;

-- 4) Members: no client updates, payment ids backend-only
REVOKE ALL ON public.members FROM anon;
REVOKE UPDATE ON public.members FROM authenticated;
REVOKE INSERT (stripe_subscription_id, stripe_customer_id) ON public.members FROM authenticated;
GRANT SELECT, INSERT, DELETE ON public.members TO authenticated;
GRANT ALL ON public.members TO service_role;

DROP POLICY IF EXISTS "Members visible to self or owner" ON public.members;
CREATE POLICY "Members visible to self or owner"
ON public.members FOR SELECT TO authenticated
USING ((auth.uid() = user_id) OR EXISTS (
  SELECT 1 FROM public.memberships m WHERE m.id = members.membership_id AND m.owner_id = auth.uid()
));

DROP POLICY IF EXISTS "Users can leave" ON public.members;
CREATE POLICY "Users can leave"
ON public.members FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can join free tiers" ON public.members;
CREATE POLICY "Users can join free tiers"
ON public.members FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND stripe_subscription_id IS NULL
  AND stripe_customer_id IS NULL
  AND EXISTS (
    SELECT 1 FROM public.tiers t
    WHERE t.id = members.tier_id AND t.membership_id = members.membership_id AND t.price_cents = 0
  )
);
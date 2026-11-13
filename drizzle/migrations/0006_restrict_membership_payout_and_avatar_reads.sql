REVOKE SELECT ON public.memberships FROM anon, authenticated;
GRANT SELECT (id, owner_id, slug, name, tagline, description, discord_server_name, accent_color, created_at, updated_at, launch_at, ends_at, category, is_featured, business_name) ON public.memberships TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_membership_stripe_account(_mid uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT stripe_account_id FROM public.memberships WHERE id = _mid AND owner_id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.get_my_membership_stripe_account(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_my_membership_stripe_account(uuid) TO authenticated;

DROP POLICY IF EXISTS "Avatar images are readable" ON storage.objects;
CREATE POLICY "Users can read their own avatar files" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (auth.uid())::text);
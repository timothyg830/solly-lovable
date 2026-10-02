CREATE TABLE public.membership_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'editor',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (membership_id, user_id)
);
GRANT SELECT, DELETE ON public.membership_staff TO authenticated;
GRANT ALL ON public.membership_staff TO service_role;
ALTER TABLE public.membership_staff ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.membership_staff_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
  revoked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.membership_staff_invites TO authenticated;
GRANT ALL ON public.membership_staff_invites TO service_role;
ALTER TABLE public.membership_staff_invites ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_membership_owner(_mid uuid, _uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.memberships WHERE id = _mid AND owner_id = _uid)
$$;

CREATE OR REPLACE FUNCTION public.is_membership_editor(_mid uuid, _uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.memberships WHERE id = _mid AND owner_id = _uid)
      OR EXISTS (SELECT 1 FROM public.membership_staff WHERE membership_id = _mid AND user_id = _uid)
$$;

CREATE POLICY "Owner and staff view staff" ON public.membership_staff FOR SELECT TO authenticated
  USING (public.is_membership_editor(membership_id, auth.uid()));
CREATE POLICY "Owner removes staff or staff leaves" ON public.membership_staff FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_membership_owner(membership_id, auth.uid()));

CREATE POLICY "Owner manages staff invites" ON public.membership_staff_invites FOR ALL TO authenticated
  USING (public.is_membership_owner(membership_id, auth.uid()))
  WITH CHECK (public.is_membership_owner(membership_id, auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Staff can update memberships" ON public.memberships FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.membership_staff s WHERE s.membership_id = memberships.id AND s.user_id = auth.uid()));
CREATE POLICY "Staff can manage tiers" ON public.tiers FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.membership_staff s WHERE s.membership_id = tiers.membership_id AND s.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.membership_staff s WHERE s.membership_id = tiers.membership_id AND s.user_id = auth.uid()));
CREATE POLICY "Staff manage invite link" ON public.membership_invites FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.membership_staff s WHERE s.membership_id = membership_invites.membership_id AND s.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.membership_staff s WHERE s.membership_id = membership_invites.membership_id AND s.user_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.protect_owner_fields()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> OLD.owner_id THEN
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id
       OR NEW.slug IS DISTINCT FROM OLD.slug
       OR NEW.stripe_account_id IS DISTINCT FROM OLD.stripe_account_id
       OR NEW.business_name IS DISTINCT FROM OLD.business_name
       OR NEW.is_featured IS DISTINCT FROM OLD.is_featured THEN
      RAISE EXCEPTION 'Only the owner can change payouts, link or ownership';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_owner_fields BEFORE UPDATE ON public.memberships
  FOR EACH ROW EXECUTE FUNCTION public.protect_owner_fields();

CREATE OR REPLACE FUNCTION public.accept_staff_invite(_token text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv public.membership_staff_invites; s text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
  SELECT * INTO inv FROM public.membership_staff_invites WHERE token = _token;
  IF NOT FOUND OR inv.revoked OR inv.expires_at < now() THEN RAISE EXCEPTION 'This invite link is invalid or expired'; END IF;
  SELECT slug INTO s FROM public.memberships WHERE id = inv.membership_id;
  IF NOT public.is_membership_owner(inv.membership_id, auth.uid()) THEN
    INSERT INTO public.membership_staff (membership_id, user_id) VALUES (inv.membership_id, auth.uid())
    ON CONFLICT (membership_id, user_id) DO NOTHING;
  END IF;
  RETURN s;
END $$;
REVOKE EXECUTE ON FUNCTION public.accept_staff_invite(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.accept_staff_invite(text) TO authenticated;
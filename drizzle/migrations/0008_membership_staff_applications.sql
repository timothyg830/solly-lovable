CREATE TABLE public.membership_recruitment (
 membership_id uuid PRIMARY KEY REFERENCES public.memberships(id) ON DELETE CASCADE,
 is_open boolean NOT NULL DEFAULT false,
 description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 3000)
);
GRANT SELECT, INSERT, UPDATE ON public.membership_recruitment TO authenticated;
GRANT ALL ON public.membership_recruitment TO service_role;
ALTER TABLE public.membership_recruitment ENABLE ROW LEVEL SECURITY;
CREATE POLICY recruitment_owner_select ON public.membership_recruitment FOR SELECT TO authenticated USING (public.is_membership_owner(membership_id,(select auth.uid())));
CREATE POLICY recruitment_owner_insert ON public.membership_recruitment FOR INSERT TO authenticated WITH CHECK (public.is_membership_owner(membership_id,(select auth.uid())));
CREATE POLICY recruitment_owner_update ON public.membership_recruitment FOR UPDATE TO authenticated USING (public.is_membership_owner(membership_id,(select auth.uid()))) WITH CHECK (public.is_membership_owner(membership_id,(select auth.uid())));

CREATE TABLE public.membership_staff_applications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
 applicant_id uuid NOT NULL,
 discord_name text NOT NULL CHECK (char_length(btrim(discord_name)) BETWEEN 1 AND 100),
 motivation text NOT NULL CHECK (char_length(btrim(motivation)) BETWEEN 1 AND 3000),
 experience text NOT NULL CHECK (char_length(experience) <= 3000),
 availability text NOT NULL CHECK (char_length(btrim(availability)) BETWEEN 1 AND 500),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
 review_note text NOT NULL DEFAULT '' CHECK (char_length(review_note) <= 2000),
 reviewed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(membership_id,applicant_id)
);
GRANT SELECT ON public.membership_staff_applications TO authenticated;
GRANT ALL ON public.membership_staff_applications TO service_role;
ALTER TABLE public.membership_staff_applications ENABLE ROW LEVEL SECURITY;
CREATE INDEX staff_applications_owner_queue_idx ON public.membership_staff_applications(membership_id,created_at DESC);
CREATE INDEX staff_applications_applicant_idx ON public.membership_staff_applications(applicant_id,created_at DESC);
CREATE POLICY applications_owner_or_applicant_read ON public.membership_staff_applications FOR SELECT TO authenticated USING (applicant_id=(select auth.uid()) OR public.is_membership_owner(membership_id,(select auth.uid())));

CREATE FUNCTION public.get_staff_recruitment(_slug text) RETURNS TABLE(membership_id uuid,name text,discord_server_name text,is_open boolean,description text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT m.id,m.name,m.discord_server_name,coalesce(r.is_open,false),coalesce(r.description,'') FROM public.memberships m LEFT JOIN public.membership_recruitment r ON r.membership_id=m.id WHERE m.slug=_slug LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.get_staff_recruitment(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_staff_recruitment(text) TO anon,authenticated,service_role;

CREATE FUNCTION public.submit_staff_application(_membership_id uuid,_discord_name text,_motivation text,_experience text,_availability text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); result uuid;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to apply'; END IF;
 PERFORM 1 FROM public.membership_recruitment WHERE membership_id=_membership_id AND is_open FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Staff applications are closed'; END IF;
 IF public.is_membership_owner(_membership_id,uid) OR EXISTS(SELECT 1 FROM public.membership_staff WHERE membership_id=_membership_id AND user_id=uid) THEN RAISE EXCEPTION 'You are already on this team'; END IF;
 INSERT INTO public.membership_staff_applications(membership_id,applicant_id,discord_name,motivation,experience,availability) VALUES(_membership_id,uid,btrim(_discord_name),btrim(_motivation),btrim(_experience),btrim(_availability)) RETURNING id INTO result;
 RETURN result;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'You have already applied to this membership';
END;
$$;
REVOKE ALL ON FUNCTION public.submit_staff_application(uuid,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_staff_application(uuid,text,text,text,text) TO authenticated,service_role;

CREATE FUNCTION public.review_staff_application(_application_id uuid,_decision text,_note text DEFAULT '') RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE app public.membership_staff_applications; uid uuid:=auth.uid();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to review'; END IF;
 IF _decision NOT IN ('accepted','rejected') OR _decision IS NULL THEN RAISE EXCEPTION 'Invalid decision'; END IF;
 SELECT * INTO app FROM public.membership_staff_applications WHERE id=_application_id FOR UPDATE;
 IF NOT FOUND OR NOT public.is_membership_owner(app.membership_id,uid) THEN RAISE EXCEPTION 'Only the membership owner can review applications'; END IF;
 IF app.status <> 'pending' THEN RAISE EXCEPTION 'This application has already been reviewed'; END IF;
 IF _decision='accepted' THEN
 INSERT INTO public.membership_staff(membership_id,user_id,role) VALUES(app.membership_id,app.applicant_id,'editor') ON CONFLICT(membership_id,user_id) DO NOTHING;
 END IF;
 UPDATE public.membership_staff_applications SET status=_decision,review_note=btrim(coalesce(_note,'')),reviewed_at=now() WHERE id=app.id;
END;
$$;
REVOKE ALL ON FUNCTION public.review_staff_application(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_staff_application(uuid,text,text) TO authenticated,service_role;
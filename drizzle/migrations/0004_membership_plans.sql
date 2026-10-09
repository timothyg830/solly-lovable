CREATE TABLE public.membership_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  kind text NOT NULL DEFAULT 'tier' CHECK (kind IN ('membership','tier')),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 120),
  description text CHECK (description IS NULL OR length(description) <= 2000),
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  perks text CHECK (perks IS NULL OR length(perks) <= 2000),
  status text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed','planned','rejected')),
  review_note text CHECK (review_note IS NULL OR length(review_note) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.membership_plans(membership_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.membership_plans TO authenticated;
GRANT ALL ON public.membership_plans TO service_role;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team reads plans" ON public.membership_plans FOR SELECT TO authenticated
  USING (public.is_membership_editor(membership_id, auth.uid()));
CREATE POLICY "Team proposes plans" ON public.membership_plans FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid() AND status = 'proposed' AND public.is_membership_editor(membership_id, auth.uid()));
CREATE POLICY "Owner reviews plans" ON public.membership_plans FOR UPDATE TO authenticated
  USING (public.is_membership_owner(membership_id, auth.uid()))
  WITH CHECK (public.is_membership_owner(membership_id, auth.uid()));
CREATE POLICY "Author or owner deletes plans" ON public.membership_plans FOR DELETE TO authenticated
  USING (created_by = auth.uid() OR public.is_membership_owner(membership_id, auth.uid()));
CREATE OR REPLACE FUNCTION public.touch_membership_plans() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); NEW.created_by = OLD.created_by; NEW.membership_id = OLD.membership_id; RETURN NEW; END $$;
CREATE TRIGGER touch_membership_plans BEFORE UPDATE ON public.membership_plans FOR EACH ROW EXECUTE FUNCTION public.touch_membership_plans();
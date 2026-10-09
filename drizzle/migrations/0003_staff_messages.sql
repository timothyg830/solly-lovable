CREATE TABLE public.membership_staff_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  body text,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (coalesce(btrim(body),'') <> '' OR image_url IS NOT NULL),
  CHECK (body IS NULL OR length(body) <= 2000)
);
CREATE INDEX ON public.membership_staff_messages(membership_id, created_at);
GRANT SELECT, INSERT, DELETE ON public.membership_staff_messages TO authenticated;
GRANT ALL ON public.membership_staff_messages TO service_role;
ALTER TABLE public.membership_staff_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team reads messages" ON public.membership_staff_messages FOR SELECT TO authenticated
  USING (public.is_membership_editor(membership_id, auth.uid()));
CREATE POLICY "Team posts messages" ON public.membership_staff_messages FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.is_membership_editor(membership_id, auth.uid()));
CREATE POLICY "Authors delete own messages" ON public.membership_staff_messages FOR DELETE TO authenticated
  USING (user_id = auth.uid());
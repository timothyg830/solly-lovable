CREATE TABLE public.ai_membership_builds (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  brief text NOT NULL,
  name text,
  status text NOT NULL DEFAULT 'building',
  blueprint jsonb,
  error text,
  ready_at timestamp with time zone NOT NULL DEFAULT now() + interval '10 minutes',
  published_membership_id uuid REFERENCES public.memberships(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ai_membership_builds TO authenticated;
GRANT ALL ON public.ai_membership_builds TO service_role;

ALTER TABLE public.ai_membership_builds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their AI builds"
ON public.ai_membership_builds FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE INDEX ai_membership_builds_user_idx ON public.ai_membership_builds(user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.touch_ai_membership_builds()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_ai_membership_builds_updated_at
BEFORE UPDATE ON public.ai_membership_builds
FOR EACH ROW EXECUTE FUNCTION public.touch_ai_membership_builds();
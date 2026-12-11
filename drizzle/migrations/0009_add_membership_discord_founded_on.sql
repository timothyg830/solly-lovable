ALTER TABLE public.memberships ADD COLUMN IF NOT EXISTS discord_founded_on date;
GRANT SELECT (discord_founded_on) ON public.memberships TO anon, authenticated;
GRANT UPDATE (discord_founded_on) ON public.memberships TO authenticated;
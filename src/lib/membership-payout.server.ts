// Server-only: stripe_account_id is not readable by browser roles.
export async function getMembershipStripeAccountId(membershipId: string): Promise<string | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("memberships").select("stripe_account_id").eq("id", membershipId).maybeSingle();
  return data?.stripe_account_id ?? null;
}

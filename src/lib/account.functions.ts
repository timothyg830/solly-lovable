import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Remove owned content first so nothing is left orphaned in the directory.
    const { data: memberships } = await supabaseAdmin
      .from("memberships")
      .select("id")
      .eq("owner_id", userId);
    const membershipIds = (memberships ?? []).map((m) => m.id);

    if (membershipIds.length) {
      await supabaseAdmin.from("membership_invites").delete().in("membership_id", membershipIds);
      await supabaseAdmin.from("members").delete().in("membership_id", membershipIds);
      await supabaseAdmin.from("tiers").delete().in("membership_id", membershipIds);
      await supabaseAdmin.from("memberships").delete().in("id", membershipIds);
    }

    const { data: fundraisers } = await supabaseAdmin
      .from("fundraisers")
      .select("id")
      .eq("owner_id", userId);
    const fundraiserIds = (fundraisers ?? []).map((f) => f.id);
    if (fundraiserIds.length) {
      await supabaseAdmin.from("fundraiser_backers").delete().in("fundraiser_id", fundraiserIds);
      await supabaseAdmin.from("fundraiser_rewards").delete().in("fundraiser_id", fundraiserIds);
      await supabaseAdmin.from("fundraisers").delete().in("id", fundraiserIds);
    }

    await supabaseAdmin.from("members").delete().eq("user_id", userId);
    await supabaseAdmin.from("fundraiser_backers").delete().eq("user_id", userId);
    await supabaseAdmin.from("feature_request_votes").delete().eq("user_id", userId);
    await supabaseAdmin.from("feature_requests").delete().eq("user_id", userId);
    await supabaseAdmin.from("profiles").delete().eq("id", userId);

    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) throw new Error("Could not delete the account. Please try again.");

    return { ok: true as const };
  });

import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const createTierCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { tierId: string }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { getOrigin } = await import("@/lib/origin.server");

    const { data: tier, error: tierErr } = await supabase
      .from("tiers")
      .select("id, name, description, price_cents, membership_id")
      .eq("id", data.tierId)
      .maybeSingle();
    if (tierErr || !tier) throw new Error("Tier not found");
    if (tier.price_cents <= 0) throw new Error("Tier is free — join directly");

    const { data: membership, error: memErr } = await supabase
      .from("memberships")
      .select("id, slug, name, business_name")
      .eq("id", tier.membership_id)
      .maybeSingle();
    if (memErr || !membership) throw new Error("Membership not found");

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) throw new Error("Payments are not configured yet. Please try again later.");

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    // Only route money to the creator when their connected account can actually receive it.
    // Otherwise the whole checkout used to fail — now the payment still goes through.
    let destination: string | null = null;
    const membershipAccountId = await (await import("@/lib/membership-payout.server")).getMembershipStripeAccountId(membership.id);
    if (membershipAccountId) {
      try {
        const acct = await stripe.accounts.retrieve(membershipAccountId);
        if (acct.charges_enabled) destination = acct.id;
      } catch {
        destination = null;
      }
    }

    const origin = getOrigin();
    const metadata = {
      tier_id: tier.id,
      membership_id: membership.id,
      user_id: userId,
    };

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: tier.price_cents,
            recurring: { interval: "month" },
            product_data: {
              name: `${membership.name} — ${tier.name}`,
              description: tier.description ?? undefined,
            },
          },
        },
      ],
      subscription_data: {
        ...(destination ? { transfer_data: { destination } } : {}),
        metadata,
      },
      metadata,
      success_url: `${origin}/m/${membership.slug}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/m/${membership.slug}?checkout=cancel`,
    });

    return { url: session.url, payoutConnected: Boolean(destination) };
  });

export const verifyTierCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { sessionId: string }) => data)
  .handler(async ({ data, context }) => {
    const { userId } = context;

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) throw new Error("Payments are not configured yet.");

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    const session = await stripe.checkout.sessions.retrieve(data.sessionId);
    if (session.payment_status !== "paid" && session.status !== "complete") {
      return { ok: false as const, reason: "Payment not completed" };
    }
    const meta = session.metadata ?? {};
    if (meta["user_id"] !== userId) {
      return { ok: false as const, reason: "Session does not belong to this user" };
    }
    const tierId = meta["tier_id"];
    const membershipId = meta["membership_id"];
    if (!tierId || !membershipId) {
      return { ok: false as const, reason: "Missing session metadata" };
    }

    // Paid tiers can no longer be self-inserted by clients (RLS allows free tiers only),
    // so grant access with the privileged client after the payment is confirmed.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("members").insert({
      membership_id: membershipId,
      tier_id: tierId,
      user_id: userId,
      stripe_subscription_id: typeof session.subscription === "string" ? session.subscription : null,
      stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
    });
    if (error && error.code !== "23505" && error.code !== "23505") {
      return { ok: false as const, reason: "Could not grant membership access" };
    }
    return { ok: true as const, membershipId, tierId };
  });

/**
 * Creates (or reuses) a Stripe Express account for the creator's membership and
 * returns a hosted onboarding link, so payouts actually land in their account.
 */
export const createPayoutOnboardingLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { membershipId: string }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { getOrigin } = await import("@/lib/origin.server");

    const { data: membership, error } = await supabase
      .from("memberships")
      .select("id, slug, owner_id, business_name")
      .eq("id", data.membershipId)
      .maybeSingle();
    if (error || !membership) throw new Error("Membership not found");
    if (membership.owner_id !== userId) throw new Error("You can only set up payouts for your own membership");

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) throw new Error("Payments are not configured yet.");

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    let accountId = await (await import("@/lib/membership-payout.server")).getMembershipStripeAccountId(membership.id);
    if (accountId) {
      try {
        await stripe.accounts.retrieve(accountId);
      } catch {
        accountId = null;
      }
    }
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "express",
        capabilities: { transfers: { requested: true }, card_payments: { requested: true } },
        business_profile: { name: membership.business_name ?? undefined },
        metadata: { membership_id: membership.id, owner_id: userId },
      });
      accountId = account.id;
      const { error: saveErr } = await supabase
        .from("memberships")
        .update({ stripe_account_id: accountId })
        .eq("id", membership.id);
      if (saveErr) throw new Error("Could not save your payout account");
    }

    const origin = getOrigin();
    const link = await stripe.accountLinks.create({
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${origin}/m/${membership.slug}/edit?payouts=refresh`,
      return_url: `${origin}/m/${membership.slug}/edit?payouts=done`,
    });

    return { url: link.url, accountId };
  });

export const getPayoutStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { membershipId: string }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: membership } = await supabase
      .from("memberships")
      .select("id, owner_id")
      .eq("id", data.membershipId)
      .maybeSingle();
    if (!membership || membership.owner_id !== userId) throw new Error("Membership not found");
    const STRIPE_ACCT_ = await (await import("@/lib/membership-payout.server")).getMembershipStripeAccountId(membership.id);
    if (!STRIPE_ACCT_) return { connected: false as const, chargesEnabled: false };

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) return { connected: false as const, chargesEnabled: false };

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });
    try {
      const acct = await stripe.accounts.retrieve(STRIPE_ACCT_);
      return { connected: true as const, chargesEnabled: Boolean(acct.charges_enabled) };
    } catch {
      return { connected: false as const, chargesEnabled: false };
    }
  });

export type StripeAccountSummary = {
  connected: boolean;
  accountId: string | null;
  businessName: string | null;
  email: string | null;
  country: string | null;
  currency: string | null;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  type: string | null;
};

const emptySummary: StripeAccountSummary = {
  connected: false,
  accountId: null,
  businessName: null,
  email: null,
  country: null,
  currency: null,
  chargesEnabled: false,
  payoutsEnabled: false,
  detailsSubmitted: false,
  type: null,
};

/** Loads the live Stripe account behind a membership so the owner can see it in DisMembership. */
export const getStripeAccountSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { membershipId: string }) => data)
  .handler(async ({ data, context }): Promise<StripeAccountSummary> => {
    const { supabase, userId } = context;
    const { data: membership } = await supabase
      .from("memberships")
      .select("id, owner_id")
      .eq("id", data.membershipId)
      .maybeSingle();
    if (!membership || membership.owner_id !== userId) throw new Error("Membership not found");
    const STRIPE_ACCT_ = await (await import("@/lib/membership-payout.server")).getMembershipStripeAccountId(membership.id);
    if (!STRIPE_ACCT_) return emptySummary;

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) return emptySummary;
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });
    try {
      const acct = await stripe.accounts.retrieve(STRIPE_ACCT_);
      return {
        connected: true,
        accountId: acct.id,
        businessName: acct.business_profile?.name ?? acct.settings?.dashboard?.display_name ?? null,
        email: acct.email ?? null,
        country: acct.country ?? null,
        currency: acct.default_currency ? acct.default_currency.toUpperCase() : null,
        chargesEnabled: Boolean(acct.charges_enabled),
        payoutsEnabled: Boolean(acct.payouts_enabled),
        detailsSubmitted: Boolean(acct.details_submitted),
        type: acct.type ?? null,
      };
    } catch {
      return emptySummary;
    }
  });

/**
 * Connects an existing Stripe account by its acct_ ID: checks the account really
 * exists on Stripe, saves it on the membership, and returns what Stripe knows about it.
 */
export const linkStripeAccountById = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { membershipId: string; accountId: string }) => data)
  .handler(async ({ data, context }): Promise<StripeAccountSummary> => {
    const { supabase, userId } = context;
    const accountId = data.accountId.trim();
    if (!/^acct_[A-Za-z0-9]+$/.test(accountId)) {
      throw new Error("That does not look like a Stripe account ID — it should start with acct_");
    }

    const { data: membership } = await supabase
      .from("memberships")
      .select("id, owner_id")
      .eq("id", data.membershipId)
      .maybeSingle();
    if (!membership || membership.owner_id !== userId) throw new Error("Membership not found");

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) throw new Error("Payments are not configured yet.");
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    let acct;
    try {
      acct = await stripe.accounts.retrieve(accountId);
    } catch {
      throw new Error("Stripe could not find that account. Check the ID, or connect a new account below.");
    }

    const businessName = acct.business_profile?.name ?? acct.settings?.dashboard?.display_name ?? null;
    const update: { stripe_account_id: string; business_name?: string } = { stripe_account_id: acct.id };
    if (businessName) update.business_name = businessName;
    const { error: saveErr } = await supabase.from("memberships").update(update).eq("id", membership.id);
    if (saveErr) throw new Error("Could not save your Stripe account");

    return {
      connected: true,
      accountId: acct.id,
      businessName,
      email: acct.email ?? null,
      country: acct.country ?? null,
      currency: acct.default_currency ? acct.default_currency.toUpperCase() : null,
      chargesEnabled: Boolean(acct.charges_enabled),
      payoutsEnabled: Boolean(acct.payouts_enabled),
      detailsSubmitted: Boolean(acct.details_submitted),
      type: acct.type ?? null,
    };
  });

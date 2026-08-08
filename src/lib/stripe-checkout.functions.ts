import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function getOrigin(): string {
  const origin = getRequestHeader("origin");
  if (origin) return origin;
  const host = getRequestHeader("host");
  const proto = getRequestHeader("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : "http://localhost:8080";
}

export const createTierCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { tierId: string }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: tier, error: tierErr } = await supabase
      .from("tiers")
      .select("id, name, description, price_cents, membership_id")
      .eq("id", data.tierId)
      .maybeSingle();
    if (tierErr || !tier) throw new Error("Tier not found");
    if (tier.price_cents <= 0) throw new Error("Tier is free — join directly");

    const { data: membership, error: memErr } = await supabase
      .from("memberships")
      .select("id, slug, name, stripe_account_id, business_name")
      .eq("id", tier.membership_id)
      .maybeSingle();
    if (memErr || !membership) throw new Error("Membership not found");
    if (!membership.stripe_account_id) {
      throw new Error("This creator hasn't connected a Stripe account yet, so paid tiers are unavailable.");
    }

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) throw new Error("Stripe not configured");

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    const origin = getOrigin();
    const successUrl = `${origin}/m/${membership.slug}?checkout=success&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}/m/${membership.slug}?checkout=cancel`;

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
        transfer_data: { destination: membership.stripe_account_id },
        metadata: {
          tier_id: tier.id,
          membership_id: membership.id,
          user_id: userId,
        },
      },
      metadata: {
        tier_id: tier.id,
        membership_id: membership.id,
        user_id: userId,
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return { url: session.url };
  });

export const verifyTierCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { sessionId: string }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) throw new Error("Stripe not configured");

    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    const session = await stripe.checkout.sessions.retrieve(data.sessionId);
    if (session.payment_status !== "paid" && session.status !== "complete") {
      return { ok: false as const, reason: "Payment not completed" };
    }
    const meta = session.metadata ?? {};
    if (meta.user_id !== userId) {
      return { ok: false as const, reason: "Session does not belong to this user" };
    }
    const tierId = meta.tier_id;
    const membershipId = meta.membership_id;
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
    if (error && error.code !== "23505") {
      return { ok: false as const, reason: "Could not grant membership access" };
    }
    void supabase;
    return { ok: true as const, membershipId, tierId };
  });

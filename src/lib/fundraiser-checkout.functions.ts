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

export const createPledgeCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { fundraiserId: string; rewardId?: string | null; amountCents?: number }) => data)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: fundraiser, error: fErr } = await supabase
      .from("fundraisers")
      .select("id, slug, title, currency, is_published, stripe_account_id, business_name")
      .eq("id", data.fundraiserId)
      .maybeSingle();
    if (fErr || !fundraiser) throw new Error("Fundraiser not found");
    if (!fundraiser.is_published) throw new Error("This fundraiser is not live yet");
    if (!fundraiser.stripe_account_id) throw new Error("This creator has not connected a Stripe account");

    let amount = Math.round(data.amountCents ?? 0);
    let label = `Pledge to ${fundraiser.title}`;
    let rewardId: string | null = null;

    if (data.rewardId) {
      const { data: reward, error: rErr } = await supabase
        .from("fundraiser_rewards")
        .select("id, title, amount_cents, fundraiser_id")
        .eq("id", data.rewardId)
        .maybeSingle();
      if (rErr || !reward || reward.fundraiser_id !== fundraiser.id) throw new Error("Reward not found");
      amount = reward.amount_cents;
      rewardId = reward.id;
      label = `${fundraiser.title} — ${reward.title}`;
    }

    if (amount < 100) throw new Error("Minimum pledge is $1");

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) throw new Error("Stripe not configured");
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    const origin = getOrigin();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: fundraiser.currency || "usd",
            unit_amount: amount,
            product_data: { name: label },
          },
        },
      ],
      payment_intent_data: {
        transfer_data: { destination: fundraiser.stripe_account_id },
      },
      metadata: {
        fundraiser_id: fundraiser.id,
        reward_id: rewardId ?? "",
        user_id: userId,
        amount_cents: String(amount),
      },
      success_url: `${origin}/f/${fundraiser.slug}?pledge=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/f/${fundraiser.slug}?pledge=cancel`,
    });

    return { url: session.url };
  });

export const verifyPledge = createServerFn({ method: "POST" })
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
    if (meta.user_id !== userId) return { ok: false as const, reason: "Session does not belong to this user" };
    if (!meta.fundraiser_id) return { ok: false as const, reason: "Missing session metadata" };

    const { data: existing } = await supabase
      .from("fundraiser_backers")
      .select("id")
      .eq("stripe_session_id", session.id)
      .maybeSingle();
    if (existing) return { ok: true as const, alreadyRecorded: true };

    // Pledges can no longer be inserted by clients — record it with the
    // privileged client only after Stripe confirms the payment, using the
    // amount Stripe actually charged.
    const paidAmount = session.amount_total ?? Number(meta.amount_cents ?? 0);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("fundraiser_backers").insert({
      fundraiser_id: meta.fundraiser_id,
      reward_id: meta.reward_id ? meta.reward_id : null,
      user_id: userId,
      amount_cents: paidAmount,
      stripe_session_id: session.id,
    });
    if (error) return { ok: false as const, reason: "Could not record your pledge" };
    return { ok: true as const, alreadyRecorded: false };
  });

import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PlanKey = "free" | "stripe_1000" | "stripe_5000";

export const PLANS: Record<PlanKey, { label: string; dailyCredits: number; priceCents: number }> = {
  free: { label: "Free", dailyCredits: 5, priceCents: 0 },
  stripe_1000: { label: "DisMembership Stripe 1000", dailyCredits: 1000, priceCents: 1900 },
  stripe_5000: { label: "DisMembership Stripe 5000", dailyCredits: 5000, priceCents: 4900 },
};

export type CreditAccount = {
  credits: number;
  dailyAllowance: number;
  plan: PlanKey;
  planLabel: string;
  isSubscriber: boolean;
  lastRefreshOn: string;
};

function planOf(value: string | null | undefined): PlanKey {
  return value === "stripe_1000" || value === "stripe_5000" ? value : "free";
}

/** Reads the caller's credit balance, creating it and topping it up once per day. */
export const getCreditAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CreditAccount> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const today = new Date().toISOString().slice(0, 10);

    const { data: existing } = await supabaseAdmin
      .from("credit_accounts")
      .select("credits, daily_allowance, plan, last_refresh_on")
      .eq("user_id", userId)
      .maybeSingle();

    if (!existing) {
      const { data: created } = await supabaseAdmin
        .from("credit_accounts")
        .insert({ user_id: userId, credits: 5, daily_allowance: 5, plan: "free", last_refresh_on: today })
        .select("credits, daily_allowance, plan, last_refresh_on")
        .single();
      const plan = planOf(created?.plan);
      return {
        credits: created?.credits ?? 5,
        dailyAllowance: created?.daily_allowance ?? 5,
        plan,
        planLabel: PLANS[plan].label,
        isSubscriber: plan !== "free",
        lastRefreshOn: created?.last_refresh_on ?? today,
      };
    }

    let credits = existing.credits;
    const plan = planOf(existing.plan);
    const allowance = existing.daily_allowance ?? PLANS[plan].dailyCredits;

    if (existing.last_refresh_on < today) {
      credits = allowance;
      await supabaseAdmin
        .from("credit_accounts")
        .update({ credits, last_refresh_on: today, updated_at: new Date().toISOString() })
        .eq("user_id", userId);
    }

    return {
      credits,
      dailyAllowance: allowance,
      plan,
      planLabel: PLANS[plan].label,
      isSubscriber: plan !== "free",
      lastRefreshOn: today,
    };
  });

/** Spends credits (default 1). Returns the remaining balance, or refuses when empty. */
export const spendCredits = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { amount?: number; reason?: string }) => data)
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const amount = Math.max(1, Math.min(100, Math.round(data.amount ?? 1)));
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const today = new Date().toISOString().slice(0, 10);

    const { data: row } = await supabaseAdmin
      .from("credit_accounts")
      .select("credits, daily_allowance, plan, last_refresh_on")
      .eq("user_id", userId)
      .maybeSingle();

    let credits = row?.credits ?? 5;
    const plan = planOf(row?.plan);
    const allowance = row?.daily_allowance ?? PLANS[plan].dailyCredits;
    if (!row) {
      await supabaseAdmin
        .from("credit_accounts")
        .insert({ user_id: userId, credits: 5, daily_allowance: 5, plan: "free", last_refresh_on: today });
      credits = 5;
    } else if (row.last_refresh_on < today) {
      credits = allowance;
    }

    if (credits < amount) {
      return { ok: false as const, credits, reason: "You're out of credits for today." };
    }

    const next = credits - amount;
    await supabaseAdmin
      .from("credit_accounts")
      .update({ credits: next, last_refresh_on: today, updated_at: new Date().toISOString() })
      .eq("user_id", userId);

    return { ok: true as const, credits: next };
  });

/** Starts a DisMembership Stripe subscription checkout that returns to the dashboard. */
export const createSollyStripeCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { plan: "stripe_1000" | "stripe_5000" }) => data)
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const plan = data.plan === "stripe_5000" ? "stripe_5000" : "stripe_1000";
    const { getOrigin } = await import("@/lib/origin.server");

    const secret = process.env["STRIPE_SECRET_KEY"];
    if (!secret) throw new Error("Payments are not configured yet.");
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

    const origin = getOrigin();
    const config = PLANS[plan];
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: config.priceCents,
            recurring: { interval: "month" },
            product_data: {
              name: `DisMembership Stripe — ${config.dailyCredits.toLocaleString()} credits/day`,
              description: "All DisMembership Stripe benefits: events & ticketing, DM support, analytics, rewards and more.",
            },
          },
        },
      ],
      metadata: { solly_plan: plan, user_id: userId },
      subscription_data: { metadata: { solly_plan: plan, user_id: userId } },
      success_url: `${origin}/dashboard?plan=${plan}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard?plan=cancel`,
    });

    return { url: session.url };
  });

/** Confirms a completed DisMembership Stripe checkout and switches the caller onto that plan. */
export const verifySollyStripeCheckout = createServerFn({ method: "POST" })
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
    if (meta["user_id"] !== userId) return { ok: false as const, reason: "This checkout belongs to another account" };
    const plan = planOf(meta["solly_plan"]);
    if (plan === "free") return { ok: false as const, reason: "Missing plan details" };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const allowance = PLANS[plan].dailyCredits;
    const today = new Date().toISOString().slice(0, 10);
    const { error } = await supabaseAdmin.from("credit_accounts").upsert(
      {
        user_id: userId,
        plan,
        daily_allowance: allowance,
        credits: allowance,
        last_refresh_on: today,
        plan_since: new Date().toISOString(),
        stripe_subscription_id: typeof session.subscription === "string" ? session.subscription : null,
        stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (error) return { ok: false as const, reason: "Could not activate your plan" };

    return { ok: true as const, plan, planLabel: PLANS[plan].label, credits: allowance };
  });

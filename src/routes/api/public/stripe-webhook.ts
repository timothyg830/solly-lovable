import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["STRIPE_SECRET_KEY"];
        const webhookSecret = process.env["STRIPE_WEBHOOK_SECRET"];
        if (!secret || !webhookSecret) {
          console.error("[stripe-webhook] missing Stripe configuration");
          return new Response("Not configured", { status: 500 });
        }

        const signature = request.headers.get("stripe-signature");
        if (!signature) return new Response("Missing signature", { status: 401 });

        const body = await request.text();

        const Stripe = (await import("stripe")).default;
        const stripe = new Stripe(secret, { apiVersion: "2025-08-27.basil" as never });

        let event: import("stripe").Stripe.Event;
        try {
          event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
        } catch {
          return new Response("Invalid signature", { status: 401 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const revoke = async (subscriptionId: string | null | undefined) => {
          if (!subscriptionId) return;
          const { error } = await supabaseAdmin
            .from("members")
            .delete()
            .eq("stripe_subscription_id", subscriptionId);
          if (error) console.error("[stripe-webhook] revoke failed", error.message);
        };

        switch (event.type) {
          case "customer.subscription.deleted": {
            await revoke(event.data.object.id);
            break;
          }
          case "customer.subscription.updated": {
            const sub = event.data.object;
            const dead = ["canceled", "unpaid", "incomplete_expired", "past_due"];
            if (dead.includes(sub.status) || sub.cancel_at_period_end === true) {
              await revoke(sub.id);
            }
            break;
          }
          case "customer.subscription.paused": {
            await revoke(event.data.object.id);
            break;
          }
          case "invoice.payment_failed": {
            const invoice = event.data.object as unknown as { subscription?: string | { id: string } | null };
            const sub = invoice.subscription;
            await revoke(typeof sub === "string" ? sub : sub?.id);
            break;
          }
          case "charge.dispute.created": {
            const charge = event.data.object.charge;
            const chargeId = typeof charge === "string" ? charge : charge?.id;
            if (chargeId) {
              const full = (await stripe.charges.retrieve(chargeId)) as unknown as { invoice?: string | { id: string } | null };
              const inv = typeof full.invoice === "string" ? full.invoice : full.invoice?.id;
              if (inv) {
                const invoice = await stripe.invoices.retrieve(inv);
                const sub = (invoice as unknown as { subscription?: string | { id: string } | null }).subscription;
                await revoke(typeof sub === "string" ? sub : sub?.id);
              }
            }
            break;
          }
          default:
            break;
        }

        return new Response("ok");
      },
    },
  },
});

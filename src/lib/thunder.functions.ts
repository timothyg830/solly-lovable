import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const input = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(4000) }))
    .min(1)
    .max(40),
});

export const askThunder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data, context }) => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const { data: ms } = await context.supabase
      .from("memberships")
      .select("id,slug,name,tagline,launch_at,ends_at")
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(20);
    const ids = (ms ?? []).map((m) => m.id);
    const [{ data: tiers }, { data: members }] = await Promise.all([
      ids.length ? context.supabase.from("tiers").select("membership_id,name,price_cents").in("membership_id", ids) : Promise.resolve({ data: [] as { membership_id: string; name: string; price_cents: number }[] }),
      ids.length ? context.supabase.from("members").select("membership_id").in("membership_id", ids) : Promise.resolve({ data: [] as { membership_id: string }[] }),
    ]);
    const summary = (ms ?? []).map((m) => ({
      name: m.name,
      link: `/m/${m.slug}`,
      tagline: m.tagline,
      launch: m.launch_at,
      ends: m.ends_at,
      members: (members ?? []).filter((x) => x.membership_id === m.id).length,
      tiers: (tiers ?? []).filter((t) => t.membership_id === m.id).map((t) => `${t.name} $${(t.price_cents / 100).toFixed(2)}`),
    }));
    const instructions = `You are Thunder, the official lightning mascot of Solly, a Discord membership platform. You help creators plan, improve and manage their memberships: tiers, pricing, perks, launches, events, staff, payouts and growth. Be upbeat, concise and practical (short paragraphs or bullets). You cannot change anything yourself; tell users where in the Solly dashboard to do it. Their memberships: ${JSON.stringify(summary)}`;
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions,
        input: data.messages.map((m) => ({ role: m.role, content: m.text })),
      });
      const text = (res.output ?? [])
        .flatMap((o) => ("content" in o && Array.isArray(o.content) ? o.content : []))
        .map((c) => ("text" in c && typeof c.text === "string" ? c.text : ""))
        .join("")
        .trim();
      return { text: text || "Zap! I couldn't come up with an answer. Try asking another way." };
    } catch (e) {
      if (e instanceof GatewayError) {
        console.error("Thunder gateway error", e.code, e.ids);
        if (e.httpStatus === 429) return { error: "Thunder is busy right now. Try again in a moment." };
        if (e.httpStatus === 402) return { error: "Thunder is out of AI credits right now." };
      } else console.error(e);
      return { error: "Thunder couldn't reply. Please try again." };
    }
  });

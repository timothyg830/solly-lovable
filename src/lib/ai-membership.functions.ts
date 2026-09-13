import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AiTier = { name: string; price: number; description: string; perks: string[]; featured: boolean };
export type AiMembershipDraft = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  tiers: AiTier[];
};

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

const SYSTEM = `You design Discord community memberships. Reply with JSON only, no markdown.
Shape: {"name":string,"tagline":string,"description":string,"tiers":[{"name":string,"price":number,"description":string,"perks":string[],"featured":boolean}]}
Rules: 3 tiers, the first one must have price 0, prices are whole US dollars per month, 3-5 concrete Discord perks per tier (roles, channels, streams, feedback), exactly one tier featured, description 2-3 sentences.`;

/** Drafts a membership (name, tagline, tiers, perks) from a plain-language idea. */
export const draftMembershipWithAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { idea: string }) => {
    const idea = (data?.idea ?? "").trim();
    if (idea.length < 8) throw new Error("Tell us a bit more about your community.");
    return { idea: idea.slice(0, 600) };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false as const, reason: "The AI builder isn't available right now." };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: data.idea },
        ],
      }),
    });

    if (res.status === 429) return { ok: false as const, reason: "The AI builder is busy — try again in a moment." };
    if (!res.ok) {
      console.error("[ai-membership] gateway error", res.status, await res.text());
      return { ok: false as const, reason: "The AI builder couldn't finish that. Try again." };
    }

    const payload = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = payload.choices?.[0]?.message?.content ?? "";
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(json) as Record<string, unknown>;
    } catch {
      return { ok: false as const, reason: "The AI builder returned something unexpected. Try again." };
    }

    const name = String(parsed.name ?? "").slice(0, 80) || "My community";
    const tiersInput = Array.isArray(parsed.tiers) ? parsed.tiers : [];
    const tiers: AiTier[] = tiersInput.slice(0, 4).map((t, i) => {
      const tier = (t ?? {}) as Record<string, unknown>;
      const perks = Array.isArray(tier.perks) ? tier.perks.map((p) => String(p).slice(0, 120)).slice(0, 6) : [];
      return {
        name: String(tier.name ?? `Tier ${i + 1}`).slice(0, 40),
        price: i === 0 ? 0 : Math.max(0, Math.min(999, Math.round(Number(tier.price) || 0))),
        description: String(tier.description ?? "").slice(0, 160),
        perks,
        featured: i === 1,
      };
    });

    const draft: AiMembershipDraft = {
      name,
      slug: slugify(name) || "my-community",
      tagline: String(parsed.tagline ?? "").slice(0, 120),
      description: String(parsed.description ?? "").slice(0, 800),
      tiers: tiers.length ? tiers : [{ name: "Supporter", price: 0, description: "Show your love", perks: ["Members-only chat"], featured: true }],
    };

    return { ok: true as const, draft };
  });

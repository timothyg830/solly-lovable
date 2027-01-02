import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildInputSchema } from "@/lib/ai-builder-input";

export type AiBuild = {
  id: string;
  brief: string;
  name: string | null;
  status: string;
  error: string | null;
  readyAt: string;
  createdAt: string;
  publishedMembershipId: string | null;
  blueprint: AiBlueprint | null;
};

export type AiBlueprint = {
  name: string;
  tagline: string;
  description: string;
  tiers: { name: string; price: number; description: string; perks: string[]; featured?: boolean }[];
};

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "membership";
}

function toBuild(row: Record<string, unknown>): AiBuild {
  return {
    id: String(row["id"]),
    brief: String(row["brief"] ?? ""),
    name: (row["name"] as string | null) ?? null,
    status: String(row["status"] ?? "building"),
    error: (row["error"] as string | null) ?? null,
    readyAt: String(row["ready_at"]),
    createdAt: String(row["created_at"]),
    publishedMembershipId: (row["published_membership_id"] as string | null) ?? null,
    blueprint: (row["blueprint"] as AiBlueprint | null) ?? null,
  };
}


/** Lists the caller's AI membership builds. */
export const listAiBuilds = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AiBuild[]> => {
    const { data, error } = await context.supabase
      .from("ai_membership_builds")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Could not load your builds.");
    return (data ?? []).map((r) => toBuild(r as Record<string, unknown>));
  });

/** Starts a membership build for one DisMembership credit; insertion charges atomically. */
export const startAiBuild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => buildInputSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const description = (data.brief ?? "").trim().slice(0, 2000);
    if (description.length < 10) return { ok: false as const, reason: "Tell the builder a bit more about your community." };
    const qa = Object.entries(data.answers ?? {})
      .filter(([, v]) => typeof v === "string" && v.trim())
      .slice(0, 10)
      .map(([k, v]) => `- ${k.slice(0, 80)}: ${v.trim().slice(0, 300)}`)
      .join("\n");
    const brief = qa ? `${description}\n\nCreator answers:\n${qa}`.slice(0, 4000) : description;
    const attachments = data.attachments ?? [];
    const textReferences = attachments.filter((file) => file.type.startsWith("text/"))
      .map((file) => `Reference: ${file.name}\n${file.content}`).join("\n\n");
    const userContent = [
      { type: "text", text: `${brief}\n\n${textReferences}` },
      ...attachments.filter((file) => file.type.startsWith("image/"))
        .map((file) => ({ type: "image_url", image_url: { url: file.content } })),
    ];

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false as const, reason: "The AI builder is not configured yet." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: inserted, error: insertErr } = await supabaseAdmin
      .from("ai_membership_builds")
      .insert({ user_id: userId, brief, status: "building" })
      .select("*")
      .single();
    if (insertErr || !inserted) return {
      ok: false as const,
      reason: insertErr?.message.includes("out of credits")
        ? "You're out of credits for today. AI builds cost 1 DisMembership credit."
        : "Could not start the build. No credits were spent.",
    };

    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Lovable-API-Key": apiKey,
          "X-Lovable-AIG-SDK": "fetch",
        },
        body: JSON.stringify({
          model: "google/gemini-3.8-flash",
          messages: [
            {
              role: "system",
              content:
                "You design Discord membership programs. Return a name, a punchy tagline, a 2-4 sentence description, and tiers ordered from cheapest to priciest (3-4 unless the creator asks for a specific count). Prices are whole US dollars per month; the first tier is free (0). If the creator says they only want free tiers or have no payouts set up yet, make every tier free. Respect their price range, audience, tone, top perks and launch plans. Each tier lists 3-5 short concrete perks. Mark exactly one tier as featured.",
            },
            { role: "user", content: userContent },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "membership_blueprint",
              strict: true,
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["name", "tagline", "description", "tiers"],
                properties: {
                  name: { type: "string" },
                  tagline: { type: "string" },
                  description: { type: "string" },
                  tiers: {
                    type: "array",
                    items: {
                      type: "object",
                      additionalProperties: false,
                      required: ["name", "price", "description", "perks", "featured"],
                      properties: {
                        name: { type: "string" },
                        price: { type: "number" },
                        description: { type: "string" },
                        perks: { type: "array", items: { type: "string" } },
                        featured: { type: "boolean" },
                      },
                    },
                  },
                },
              },
            },
          },
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        const reason =
          res.status === 402
            ? "The workspace is out of AI credits — top up to keep using the builder."
            : res.status === 429
              ? "The AI builder is busy right now. Try again in a minute."
              : "The AI builder could not finish this one.";
        await supabaseAdmin
          .from("ai_membership_builds")
          .update({ status: "failed", error: body.slice(0, 500) })
          .eq("id", inserted.id);
        return { ok: false as const, reason };
      }

      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const content = json.choices?.[0]?.message?.content ?? "";
      const blueprint = JSON.parse(content) as AiBlueprint;

      const { data: updated, error: updateErr } = await supabaseAdmin
        .from("ai_membership_builds")
        .update({ blueprint, name: blueprint.name, status: "building" })
        .eq("id", inserted.id)
        .select("*")
        .single();

      if (updateErr || !updated) throw new Error("Could not save the generated membership.");
      return { ok: true as const, build: toBuild(updated as Record<string, unknown>) };
    } catch {
      await supabaseAdmin
        .from("ai_membership_builds")
        .update({ status: "failed", error: "generation_error" })
        .eq("id", inserted.id);
      return { ok: false as const, reason: "The AI builder ran into a problem. Try again." };
    }
  });

/** Publishes a finished AI build as a real membership with its tiers. */
export const publishAiBuild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: row } = await supabaseAdmin
      .from("ai_membership_builds")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", userId)
      .maybeSingle();
    if (!row) return { ok: false as const, reason: "Build not found." };
    if (row.published_membership_id) return { ok: false as const, reason: "This build is already published." };
    if (!row.blueprint) return { ok: false as const, reason: "This build didn't finish — start a new one." };
    if (new Date(row.ready_at).getTime() > Date.now()) {
      return { ok: false as const, reason: "The builder is still working on this one." };
    }

    const bp = row.blueprint as AiBlueprint;
    const slug = `${slugify(bp.name)}-${Math.random().toString(36).slice(2, 6)}`;
    const { data: mem, error: memErr } = await supabaseAdmin
      .from("memberships")
      .insert({
        owner_id: userId,
        slug,
        name: bp.name,
        tagline: bp.tagline ?? null,
        description: bp.description ?? null,
      })
      .select("id, slug")
      .single();
    if (memErr || !mem) return { ok: false as const, reason: "Could not publish this membership." };

    const tiers = (bp.tiers ?? []).slice(0, 6).map((t, i) => ({
      membership_id: mem.id,
      name: t.name || `Tier ${i + 1}`,
      description: t.description || null,
      price_cents: Math.max(0, Math.round((Number(t.price) || 0) * 100)),
      perks: (t.perks ?? []).slice(0, 8),
      sort_order: i,
      is_featured: !!t.featured,
    }));
    if (tiers.length) await supabaseAdmin.from("tiers").insert(tiers);

    await supabaseAdmin
      .from("ai_membership_builds")
      .update({ status: "published", published_membership_id: mem.id })
      .eq("id", row.id);

    return { ok: true as const, slug: mem.slug };
  });

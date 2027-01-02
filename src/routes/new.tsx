import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { spendCredits } from "@/lib/credits.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";
import { Plus, Trash2, Star } from "lucide-react";

export const Route = createFileRoute("/new")({
  head: () => ({ meta: [
    { title: "Create a membership — DisMembership" },
    { name: "description", content: "Create your Discord membership with tiers, perks and a shareable DisMembership link." },
    { property: "og:title", content: "Create a membership — DisMembership" },
    { property: "og:description", content: "Create your Discord membership with tiers, perks and a shareable DisMembership link." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: NewMembership,
});

type TierDraft = { name: string; price: string; description: string; perks: string; featured: boolean };

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

function NewMembership() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [discordName, setDiscordName] = useState("");
  const [discordUrl, setDiscordUrl] = useState("");
  const [launchAt, setLaunchAt] = useState("");
  const [isSpecial, setIsSpecial] = useState(false);
  const [endsAt, setEndsAt] = useState("");
  const [tiers, setTiers] = useState<TierDraft[]>([
    { name: "Supporter", price: "0", description: "Show your love", perks: "Members-only chat\nSupporter role", featured: false },
    { name: "Pro", price: "9", description: "For real fans", perks: "All Supporter perks\nWeekly stream\nEarly access", featured: true },
  ]);
  const [stripeAccountId, setStripeAccountId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [busy, setBusy] = useState(false);
  const spend = useServerFn(spendCredits);

  useEffect(() => { if (!loading && !user) navigate({ to: "/auth" }); }, [user, loading, navigate]);
  useEffect(() => { if (!slugTouched) setSlug(slugify(name)); }, [name, slugTouched]);

  const updateTier = (i: number, patch: Partial<TierDraft>) => setTiers((prev) => prev.map((t, idx) => idx === i ? { ...t, ...patch } : t));
  const addTier = () => setTiers((p) => [...p, { name: "", price: "0", description: "", perks: "", featured: false }]);
  const removeTier = (i: number) => setTiers((p) => p.filter((_, idx) => idx !== i));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !slug.trim()) { toast.error("Name and link are required"); return; }
    if (tiers.length === 0) { toast.error("Add at least one tier"); return; }
    const launchIso = launchAt ? new Date(launchAt).toISOString() : null;
    const endsIso = isSpecial && endsAt ? new Date(endsAt).toISOString() : null;
    if (launchIso && endsIso && new Date(endsIso) <= new Date(launchIso)) {
      toast.error("End date must be after the launch date"); return;
    }
    const hasPaid = tiers.some((t) => Math.round(parseFloat(t.price || "0") * 100) > 0);
    if (hasPaid && (!stripeAccountId.trim() || !businessName.trim())) {
      toast.error("Add your Stripe account ID and business name to sell paid tiers"); return;
    }
    if (stripeAccountId.trim() && !/^acct_[A-Za-z0-9]+$/.test(stripeAccountId.trim())) {
      toast.error("Stripe account ID should look like acct_XXXXXXXX"); return;
    }
    setBusy(true);
    try {
      const spent = await spend({ data: { amount: 1, reason: "membership" } });
      if (!spent.ok) {
        toast.error(`${spent.reason} Credits reset every day, or upgrade to DisMembership Stripe.`);
        setBusy(false);
        return;
      }

      const { data: mem, error: mErr } = await supabase.from("memberships").insert({
        owner_id: user.id, slug, name, tagline: tagline || null, description: description || null,
        discord_server_name: discordName || null,
        launch_at: launchIso, ends_at: endsIso,
        stripe_account_id: stripeAccountId.trim() || null,
        business_name: businessName.trim() || null,
      }).select("id,slug").single();
      if (mErr) throw mErr;

      if (discordUrl.trim()) {
        const { error: iErr } = await supabase
          .from("membership_invites")
          .insert({ membership_id: mem.id, invite_url: discordUrl.trim() });
        if (iErr) throw iErr;
      }

      const rows = tiers.map((t, i) => ({
        membership_id: mem.id,
        name: t.name || `Tier ${i + 1}`,
        description: t.description || null,
        price_cents: Math.max(0, Math.round(parseFloat(t.price || "0") * 100)),
        perks: t.perks.split("\n").map((p) => p.trim()).filter(Boolean),
        sort_order: i,
        is_featured: t.featured,
      }));
      const { error: tErr } = await supabase.from("tiers").insert(rows);
      if (tErr) throw tErr;

      toast.success("Membership created!");
      navigate({ to: "/m/$slug", params: { slug: mem.slug } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create";
      toast.error(msg.includes("duplicate") ? "That link is taken — try another." : msg);
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">← Back to dashboard</Link>
        <h1 className="mt-4 text-3xl font-bold">Create a membership</h1>
        <p className="mt-1 text-sm text-muted-foreground">Design tiers, list the perks, and get a link to paste in your Discord.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-6">
          {/* Basics */}
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">The basics</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Community name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Pixel Forge" className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Your DisMembership link</label>
                <div className="mt-1 flex items-center rounded-xl border border-border bg-surface focus-within:border-primary">
                  <span className="pl-4 pr-1 text-sm text-muted-foreground">solly.link/</span>
                  <input required value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} placeholder="pixel-forge" className="flex-1 rounded-r-xl bg-transparent py-2.5 pr-4 text-sm outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tagline</label>
                <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="A cozy home for indie game devs" className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">About</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What is your community about?" className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              </div>
            </div>
          </section>

          {/* Discord */}
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Connect your Discord server</h2>
            <p className="mt-1 text-xs text-muted-foreground">This shows on your public membership page so fans know where they're headed.</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Server name</label>
                <input value={discordName} onChange={(e) => setDiscordName(e.target.value)} placeholder="Pixel Forge HQ" className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Discord invite URL</label>
                <input type="url" value={discordUrl} onChange={(e) => setDiscordUrl(e.target.value)} placeholder="https://discord.gg/abcdef" className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              </div>
            </div>
          </section>

          {/* Launch */}
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Launch & availability</h2>
            <p className="mt-1 text-xs text-muted-foreground">Pick a launch date to build hype — the page shows a countdown until it goes live. Leave empty to launch right away.</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Launch date & time</label>
                <input type="datetime-local" value={launchAt} onChange={(e) => setLaunchAt(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
              </div>
              <label className="flex items-center gap-2 pt-1 text-sm">
                <input type="checkbox" checked={isSpecial} onChange={(e) => setIsSpecial(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                <span>This is a special, limited-time membership</span>
              </label>
              {isSpecial && (
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Membership end date & time</label>
                  <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none" />
                  <p className="mt-1 text-xs text-muted-foreground">After this date new members can't join and the page shows it as closed.</p>
                </div>
              )}
            </div>
          </section>




          {/* Payouts */}
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Payouts</h2>
            <p className="mt-1 text-xs text-muted-foreground">Money from paid tiers goes straight to your own Stripe account — DisMembership never holds it. Add your Stripe account ID (starts with acct_) and your business name to enable paid tiers.</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Stripe account ID</label>
                <input value={stripeAccountId} onChange={(e) => setStripeAccountId(e.target.value.trim())} placeholder="acct_1A2b3C4d5E6f7G8h" className={"mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none"} />
                <p className="mt-1 text-xs text-muted-foreground">Find it in your Stripe dashboard under Settings → Account details.</p>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Business or creator name</label>
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Pixel Forge LLC" className={"mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none"} />
              </div>
            </div>
          </section>

          {/* Tiers */}
          <section className="card-surface rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tiers & perks</h2>
                <p className="mt-1 text-xs text-muted-foreground">Paid tiers require your Stripe payout details above.</p>
              </div>
              <button type="button" onClick={addTier} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
                <Plus className="h-3 w-3" /> Add tier
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {tiers.map((t, i) => (
                <div key={i} className={`rounded-2xl border p-4 ${t.featured ? "border-primary bg-primary/5" : "border-border bg-surface/50"}`}>
                  <div className="flex items-center gap-3">
                    <input value={t.name} onChange={(e) => updateTier(i, { name: e.target.value })} placeholder="Tier name" className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                    <div className="flex items-center rounded-lg border border-border bg-surface">
                      <span className="pl-3 text-sm text-muted-foreground">$</span>
                      <input type="number" min="0" step="1" value={t.price} onChange={(e) => updateTier(i, { price: e.target.value })} className="w-20 bg-transparent px-2 py-2 text-sm outline-none" />
                      <span className="pr-3 text-xs text-muted-foreground">/mo</span>
                    </div>
                    <button type="button" onClick={() => updateTier(i, { featured: !t.featured })} title="Highlight tier" className={`rounded-lg border border-border p-2 hover:bg-muted ${t.featured ? "text-primary" : "text-muted-foreground"}`}>
                      <Star className="h-4 w-4" fill={t.featured ? "currentColor" : "none"} />
                    </button>
                    {tiers.length > 1 && (
                      <button type="button" onClick={() => removeTier(i)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-destructive/20 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <input value={t.description} onChange={(e) => updateTier(i, { description: e.target.value })} placeholder="Short description" className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                  <textarea value={t.perks} onChange={(e) => updateTier(i, { perks: e.target.value })} rows={3} placeholder={"One perk per line, e.g.\nMembers-only channel\nWeekly stream"} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-end gap-3">
            <Link to="/dashboard" className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium hover:bg-muted">Cancel</Link>
            <button type="submit" disabled={busy} className="btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60">
              {busy ? "Creating…" : "Create membership"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";
import { Plus, Trash2, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/fundraisers/new")({
  component: NewFundraiser,
  head: () => ({
    meta: [
      { title: "Start a fundraiser — DisMembership" },
      { name: "description", content: "Launch a goal-based fundraiser on DisMembership with reward tiers, a deadline and Stripe payouts to your connected business account." },
      { property: "og:title", content: "Start a fundraiser on DisMembership" },
      { property: "og:description", content: "Set a goal, add rewards, connect Stripe, and let anyone back your project." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type RewardDraft = { title: string; amount: string; description: string; limit: string };

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

const input =
  "mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none";

function NewFundraiser() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [goal, setGoal] = useState("5000");
  const [launchAt, setLaunchAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [stripeAccount, setStripeAccount] = useState("");
  const [rewards, setRewards] = useState<RewardDraft[]>([
    { title: "Early supporter", amount: "10", description: "A thank-you shout-out and supporter role", limit: "" },
    { title: "Backer bundle", amount: "50", description: "Everything above plus exclusive updates and merch", limit: "100" },
  ]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loading && !user) navigate({ to: "/auth" }); }, [user, loading, navigate]);
  useEffect(() => { if (!slugTouched) setSlug(slugify(title)); }, [title, slugTouched]);

  const stripeReady = /^acct_[A-Za-z0-9]{6,}$/.test(stripeAccount.trim()) && businessName.trim().length > 1;

  const updateReward = (i: number, patch: Partial<RewardDraft>) =>
    setRewards((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const onSubmit = async (publish: boolean) => {
    if (!user) return;
    if (!title.trim() || !slug.trim()) { toast.error("Title and link are required"); return; }
    const goalCents = Math.max(0, Math.round(parseFloat(goal || "0") * 100));
    if (goalCents < 100) { toast.error("Set a funding goal of at least $1"); return; }
    if (publish && !stripeReady) {
      toast.error("Connect your Stripe account and business details before going live");
      return;
    }
    const launchIso = launchAt ? new Date(launchAt).toISOString() : null;
    const endsIso = endsAt ? new Date(endsAt).toISOString() : null;
    if (launchIso && endsIso && new Date(endsIso) <= new Date(launchIso)) {
      toast.error("The deadline must be after the launch date"); return;
    }

    setBusy(true);
    try {
      const { data: fund, error: fErr } = await supabase
        .from("fundraisers")
        .insert({
          owner_id: user.id,
          slug,
          title,
          tagline: tagline || null,
          description: description || null,
          category: category || null,
          goal_cents: goalCents,
          launch_at: launchIso,
          ends_at: endsIso,
          is_published: publish,
          business_name: businessName.trim() || null,
          stripe_account_id: stripeAccount.trim() || null,
        })
        .select("id,slug")
        .single();
      if (fErr) throw fErr;

      const rows = rewards
        .filter((r) => r.title.trim())
        .map((r, i) => ({
          fundraiser_id: fund.id,
          title: r.title,
          description: r.description || null,
          amount_cents: Math.max(0, Math.round(parseFloat(r.amount || "0") * 100)),
          claim_limit: r.limit ? Math.max(1, parseInt(r.limit, 10)) : null,
          sort_order: i,
        }));
      if (rows.length) {
        const { error: rErr } = await supabase.from("fundraiser_rewards").insert(rows);
        if (rErr) throw rErr;
      }

      toast.success(publish ? "Fundraiser is live!" : "Draft saved");
      navigate({ to: "/f/$slug", params: { slug: fund.slug } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create fundraiser";
      toast.error(msg.includes("duplicate") ? "That link is taken — try another." : msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <Link to="/create" className="text-sm text-muted-foreground hover:text-foreground">← Back</Link>
        <h1 className="mt-4 text-3xl font-bold">Start a fundraiser</h1>
        <p className="mt-1 text-sm text-muted-foreground">Set a goal, add rewards, and share one link. Anyone can back it — no membership needed.</p>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(true); }} className="mt-8 space-y-6">
          <section className="card-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">The project</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Pixel Forge: Season 2" className={input} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Your DisMembership link</label>
                <div className="mt-1 flex items-center rounded-xl border border-border bg-surface focus-within:border-primary">
                  <span className="pl-4 pr-1 text-sm text-muted-foreground">solly.link/f/</span>
                  <input required value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} placeholder="pixel-forge-s2" className="flex-1 rounded-r-xl bg-transparent py-2.5 pr-4 text-sm outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tagline</label>
                <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Help us ship the next chapter" className={input} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Story</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="What are you raising for, and what happens when you hit the goal?" className={input} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Category</label>
                  <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Games, Music, Tech…" className={input} />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Funding goal (USD)</label>
                  <input type="number" min="1" step="1" value={goal} onChange={(e) => setGoal(e.target.value)} className={input} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Launch date & time</label>
                  <input type="datetime-local" value={launchAt} onChange={(e) => setLaunchAt(e.target.value)} className={input} />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Deadline</label>
                  <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={input} />
                </div>
              </div>
            </div>
          </section>

          <section className={`card-surface rounded-2xl p-6 ${stripeReady ? "" : "border-accent/40"}`}>
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className={`h-4 w-4 ${stripeReady ? "text-accent" : "text-muted-foreground"}`} /> Stripe & business (required to go live)
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Pledges are charged on Stripe and paid out to your connected account. Grab your account ID from your Stripe dashboard — it starts with <code>acct_</code>.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Registered business or creator name</label>
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Pixel Forge Studios LLC" className={input} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Stripe account ID</label>
                <input value={stripeAccount} onChange={(e) => setStripeAccount(e.target.value)} placeholder="acct_1234567890" className={input} />
              </div>
              <a href="https://dashboard.stripe.com/settings/account" target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-semibold text-primary hover:underline">
                Open Stripe account settings →
              </a>
            </div>
          </section>

          <section className="card-surface rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Rewards</h2>
                <p className="mt-1 text-xs text-muted-foreground">Backers pick a reward and pay that amount. Add a claim limit for limited editions.</p>
              </div>
              <button type="button" onClick={() => setRewards((p) => [...p, { title: "", amount: "0", description: "", limit: "" }])} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
                <Plus className="h-3 w-3" /> Add reward
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {rewards.map((r, i) => (
                <div key={i} className="rounded-2xl border border-border bg-surface/50 p-4">
                  <div className="flex items-center gap-3">
                    <input value={r.title} onChange={(e) => updateReward(i, { title: e.target.value })} placeholder="Reward name" className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                    <div className="flex items-center rounded-lg border border-border bg-surface">
                      <span className="pl-3 text-sm text-muted-foreground">$</span>
                      <input type="number" min="1" step="1" value={r.amount} onChange={(e) => updateReward(i, { amount: e.target.value })} className="w-20 bg-transparent px-2 py-2 text-sm outline-none" />
                    </div>
                    <input value={r.limit} onChange={(e) => updateReward(i, { limit: e.target.value })} placeholder="Limit" className="w-20 rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                    {rewards.length > 1 && (
                      <button type="button" onClick={() => setRewards((p) => p.filter((_, idx) => idx !== i))} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-destructive/20 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <textarea value={r.description} onChange={(e) => updateReward(i, { description: e.target.value })} rows={2} placeholder="What does this backer get?" className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap justify-end gap-3">
            <Link to="/dashboard" className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium hover:bg-muted">Cancel</Link>
            <button type="button" disabled={busy} onClick={() => onSubmit(false)} className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-60">
              Save as draft
            </button>
            <button type="submit" disabled={busy || !stripeReady} title={stripeReady ? undefined : "Connect Stripe and add business details first"} className="btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60">
              {busy ? "Launching…" : "Launch fundraiser"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

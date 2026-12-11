import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";
import { useServerFn } from "@tanstack/react-start";
import { createPayoutOnboardingLink } from "@/lib/stripe-checkout.functions";
import { Plus, Trash2, Star } from "lucide-react";

export const Route = createFileRoute("/m_/$slug/edit")({
  component: EditMembership,
  head: ({ params }) => ({
    meta: [
      { title: `Edit ${params.slug} — Solly` },
      { name: "description", content: `Update tiers, perks, launch dates and Discord details for the ${params.slug} membership on Solly.` },
      { property: "og:title", content: `Edit ${params.slug} on Solly` },
      { property: "og:description", content: "Update your membership tiers, perks and launch schedule." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type TierDraft = {
  id?: string;
  name: string;
  price: string;
  description: string;
  perks: string;
  featured: boolean;
};

const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function EditMembership() {
  const { slug } = Route.useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [memId, setMemId] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [discordName, setDiscordName] = useState("");
  const [discordUrl, setDiscordUrl] = useState("");
  const [foundedOn, setFoundedOn] = useState("");
  const [launchAt, setLaunchAt] = useState("");
  const [isSpecial, setIsSpecial] = useState(false);
  const [endsAt, setEndsAt] = useState("");
  const [tiers, setTiers] = useState<TierDraft[]>([]);
  const [removedTierIds, setRemovedTierIds] = useState<string[]>([]);
  const [stripeAccountId, setStripeAccountId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [busy, setBusy] = useState(false);
  const [isOwner, setIsOwner] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const connectPayouts = useServerFn(createPayoutOnboardingLink);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    (async () => {
      const { data: m, error } = await supabase
        .from("memberships")
        .select("id,name,tagline,description,discord_server_name,discord_founded_on,launch_at,ends_at,owner_id,business_name")
        .eq("slug", slug).maybeSingle();
      if (error || !m) { toast.error("Membership not found"); navigate({ to: "/dashboard" }); return; }
      const owner = m.owner_id === user.id;
      if (!owner) {
        const { data: st } = await supabase.from("membership_staff").select("id").eq("membership_id", m.id).eq("user_id", user.id).maybeSingle();
        if (!st) { toast.error("You can only edit memberships you own or staff"); navigate({ to: "/dashboard" }); return; }
      }
      setIsOwner(owner);
      setMemId(m.id);
      setName(m.name);
      setTagline(m.tagline ?? "");
      setDescription(m.description ?? "");
      setDiscordName(m.discord_server_name ?? "");
      setFoundedOn(m.discord_founded_on ?? "");
      if (owner) { const { data: acct } = await supabase.rpc("get_my_membership_stripe_account", { _mid: m.id }); setStripeAccountId(acct ?? ""); }
      setBusinessName(m.business_name ?? "");
      const { data: inv } = await supabase
        .from("membership_invites").select("invite_url").eq("membership_id", m.id).maybeSingle();
      setDiscordUrl(inv?.invite_url ?? "");
      setLaunchAt(toLocalInput(m.launch_at));
      setIsSpecial(Boolean(m.ends_at));
      setEndsAt(toLocalInput(m.ends_at));

      const { data: ts } = await supabase
        .from("tiers").select("id,name,description,price_cents,perks,is_featured,sort_order")
        .eq("membership_id", m.id).order("sort_order");
      setTiers(
        (ts ?? []).map((t) => ({
          id: t.id,
          name: t.name,
          price: (t.price_cents / 100).toString(),
          description: t.description ?? "",
          perks: (Array.isArray(t.perks) ? (t.perks as string[]) : []).join("\n"),
          featured: t.is_featured,
        })),
      );
      setFetching(false);
    })();
  }, [slug, user, loading, navigate]);

  const updateTier = (i: number, patch: Partial<TierDraft>) =>
    setTiers((prev) => prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  const addTier = () => setTiers((p) => [...p, { name: "", price: "0", description: "", perks: "", featured: false }]);
  const removeTier = (i: number) =>
    setTiers((p) => {
      const t = p[i];
      if (t.id) setRemovedTierIds((ids) => [...ids, t.id!]);
      return p.filter((_, idx) => idx !== i);
    });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memId) return;
    if (!name.trim()) { toast.error("Name is required"); return; }
    if (tiers.length === 0) { toast.error("Keep at least one tier"); return; }
    const launchIso = launchAt ? new Date(launchAt).toISOString() : null;
    const endsIso = isSpecial && endsAt ? new Date(endsAt).toISOString() : null;
    if (launchIso && endsIso && new Date(endsIso) <= new Date(launchIso)) {
      toast.error("End date must be after the launch date"); return;
    }
    const hasPaid = tiers.some((t) => Math.round(parseFloat(t.price || "0") * 100) > 0);
    if (isOwner && hasPaid && (!stripeAccountId.trim() || !businessName.trim())) {
      toast.error("Add your Stripe account ID and business name to sell paid tiers"); return;
    }
    if (stripeAccountId.trim() && !/^acct_[A-Za-z0-9]+$/.test(stripeAccountId.trim())) {
      toast.error("Stripe account ID should look like acct_XXXXXXXX"); return;
    }
    setBusy(true);
    try {
      const { error: mErr } = await supabase.from("memberships").update({
        name,
        tagline: tagline || null,
        description: description || null,
        discord_server_name: discordName || null,
        discord_founded_on: foundedOn || null,
        launch_at: launchIso,
        ends_at: endsIso,
        ...(isOwner ? { stripe_account_id: stripeAccountId.trim() || null, business_name: businessName.trim() || null } : {}),
        updated_at: new Date().toISOString(),
      }).eq("id", memId);
      if (mErr) throw mErr;

      const { error: iErr } = await supabase
        .from("membership_invites")
        .upsert({ membership_id: memId, invite_url: discordUrl.trim() || null }, { onConflict: "membership_id" });
      if (iErr) throw iErr;

      if (removedTierIds.length) {
        const { error } = await supabase.from("tiers").delete().in("id", removedTierIds);
        if (error) throw error;
      }

      for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i];
        const row = {
          membership_id: memId,
          name: t.name || `Tier ${i + 1}`,
          description: t.description || null,
          price_cents: Math.max(0, Math.round(parseFloat(t.price || "0") * 100)),
          perks: t.perks.split("\n").map((p) => p.trim()).filter(Boolean),
          sort_order: i,
          is_featured: t.featured,
        };
        const { error } = t.id
          ? await supabase.from("tiers").update(row).eq("id", t.id)
          : await supabase.from("tiers").insert(row);
        if (error) throw error;
      }

      toast.success("Membership updated");
      navigate({ to: "/m/$slug", params: { slug } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save changes");
    } finally {
      setBusy(false);
    }
  };

  const deleteMembership = async () => {
    if (!memId) return;
    if (!window.confirm("Delete this membership and all its tiers? This can't be undone.")) return;
    setBusy(true);
    const { error } = await supabase.from("memberships").delete().eq("id", memId);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Membership deleted");
    navigate({ to: "/dashboard" });
  };

  const inputClass = "mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm focus:border-primary focus:outline-none";

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">← Back to dashboard</Link>
        <h1 className="mt-4 text-3xl font-bold">Edit membership</h1>
        <p className="mt-1 text-sm text-muted-foreground">Update your details, add new tiers, and adjust your launch schedule.</p>

        {fetching ? (
          <div className="mt-8 space-y-4">
            {[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface/60" />)}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-6">
            <section className="card-surface rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">The basics</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Community name</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Your Solly link</label>
                  <div className="mt-1 rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm text-muted-foreground">solly.link/{slug}</div>
                  <p className="mt-1 text-xs text-muted-foreground">Links can't change so shared links keep working.</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Tagline</label>
                  <input value={tagline} onChange={(e) => setTagline(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">About</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={inputClass} />
                </div>
              </div>
            </section>

            <section className="card-surface rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Your Discord server</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Server name</label>
                  <input value={discordName} onChange={(e) => setDiscordName(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="discord-founded" className="text-xs font-medium text-muted-foreground">Discord server founded</label>
                  <input id="discord-founded" type="date" value={foundedOn} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setFoundedOn(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Discord invite URL</label>
                  <input type="url" value={discordUrl} onChange={(e) => setDiscordUrl(e.target.value)} className={inputClass} />
                </div>
              </div>
            </section>

            <section className="card-surface rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Launch & availability</h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Launch date & time</label>
                  <input type="datetime-local" value={launchAt} onChange={(e) => setLaunchAt(e.target.value)} className={inputClass} />
                </div>
                <label className="flex items-center gap-2 pt-1 text-sm">
                  <input type="checkbox" checked={isSpecial} onChange={(e) => setIsSpecial(e.target.checked)} className="h-4 w-4" />
                  <span>This is a special, limited-time membership</span>
                </label>
                {isSpecial && (
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Membership end date & time</label>
                    <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={inputClass} />
                  </div>
                )}
              </div>
            </section>

            {/* Payouts */}
            {isOwner && <section className="card-surface rounded-2xl p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Payouts</h2>
              <p className="mt-1 text-xs text-muted-foreground">Money from paid tiers goes straight to your own Stripe account — Solly never holds it. Add your Stripe account ID (starts with acct_) and your business name to enable paid tiers.</p>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Stripe account ID</label>
                  <input value={stripeAccountId} onChange={(e) => setStripeAccountId(e.target.value.trim())} placeholder="acct_1A2b3C4d5E6f7G8h" className={inputClass} />
                  <p className="mt-1 text-xs text-muted-foreground">Already have a Stripe account? Paste its ID (Stripe → Settings → Account details). Otherwise connect one below and Solly sets it up for you.</p>
                  <button
                    type="button"
                    disabled={!memId || connecting}
                    onClick={async () => {
                      if (!memId) return;
                      setConnecting(true);
                      try {
                        const res = await connectPayouts({ data: { membershipId: memId } });
                        if (res.url) window.location.href = res.url;
                      } catch (e) {
                        toast.error(e instanceof Error ? e.message : "Could not start Stripe setup");
                      } finally {
                        setConnecting(false);
                      }
                    }}
                    className="mt-3 inline-flex rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold hover:bg-muted disabled:opacity-60"
                  >
                    {connecting ? "Opening Stripe…" : "Connect Stripe & enable payouts"}
                  </button>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Business or creator name</label>
                  <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Pixel Forge LLC" className={inputClass} />
                </div>
              </div>
            </section>}

            {!isOwner && <p className="rounded-xl border border-border bg-surface/60 px-4 py-3 text-xs text-muted-foreground">You're editing as staff. Payouts and deleting stay with the owner.</p>}

            <section className="card-surface rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tiers & perks</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Add new tiers any time — existing members keep their tier.</p>
                </div>
                <button type="button" onClick={addTier} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
                  <Plus className="h-3 w-3" /> Add tier
                </button>
              </div>
              <div className="mt-4 space-y-4">
                {tiers.map((t, i) => (
                  <div key={t.id ?? `new-${i}`} className={`rounded-2xl border p-4 ${t.featured ? "border-primary bg-primary/5" : "border-border bg-surface/50"}`}>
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
                    <textarea value={t.perks} onChange={(e) => updateTier(i, { perks: e.target.value })} rows={3} placeholder="One perk per line" className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                  </div>
                ))}
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {isOwner ? <button type="button" onClick={deleteMembership} disabled={busy} className="rounded-xl border border-destructive/40 px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10">
                Delete membership
              </button> : <span />}
              <div className="flex gap-3">
                <Link to="/m/$slug" params={{ slug }} className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium hover:bg-muted">Cancel</Link>
                <button type="submit" disabled={busy} className="btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60">
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

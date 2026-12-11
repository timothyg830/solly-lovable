import { createFileRoute, notFound, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { SollyLogo } from "@/components/SollyLogo";
import { createTierCheckout, verifyTierCheckout } from "@/lib/stripe-checkout.functions";

import { Check, Copy, ExternalLink, Users, Star, Rocket, CalendarClock } from "lucide-react";

type Membership = {
  id: string; slug: string; name: string; tagline: string | null; description: string | null;
  owner_id: string; discord_server_name: string | null; discord_founded_on: string | null;
  launch_at: string | null; ends_at: string | null;
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

const fmtDay = (ymd: string) =>
  new Date(`${ymd}T00:00:00`).toLocaleDateString(undefined, { dateStyle: "long" });

function countdown(target: number, now: number) {
  const ms = Math.max(0, target - now);
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return d > 0 ? `${d}d ${h}h ${m}m` : h > 0 ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`;
}

type Tier = {
  id: string; name: string; description: string | null; price_cents: number;
  perks: string[]; is_featured: boolean; sort_order: number;
};

export const Route = createFileRoute("/m/$slug")({
  component: MembershipPage,
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — on Solly` },
      { name: "description", content: `Join the ${params.slug} membership on Solly and get access to exclusive perks.` },
      { property: "og:title", content: `${params.slug} on Solly` },
      { property: "og:description", content: `Support ${params.slug} and unlock member perks.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function MembershipPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mem, setMem] = useState<Membership | null>(null);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [memberCount, setMemberCount] = useState(0);
  const [myTierId, setMyTierId] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    (async () => {
      const { data: m, error } = await supabase
        .from("memberships")
        .select("id,slug,name,tagline,description,owner_id,discord_server_name,discord_founded_on,launch_at,ends_at")
        .eq("slug", slug).maybeSingle();
      if (error || !m) { setLoading(false); throw notFound(); }
      setMem(m as Membership);
      const { data: ts } = await supabase.from("tiers").select("*").eq("membership_id", m.id).order("sort_order");
      setTiers((ts ?? []) as Tier[]);
      const { count } = await supabase.from("members").select("*", { count: "exact", head: true }).eq("membership_id", m.id);
      setMemberCount(count ?? 0);
      if (user) {
        const { data: mine } = await supabase.from("members").select("tier_id").eq("membership_id", m.id).eq("user_id", user.id).maybeSingle();
        const tierId = (mine as { tier_id: string } | null)?.tier_id ?? null;
        setMyTierId(tierId);
        const isOwner = m.owner_id === user.id;
        if (tierId || isOwner) {
          const { data: invite } = await supabase
            .from("membership_invites").select("invite_url").eq("membership_id", m.id).maybeSingle();
          setInviteUrl(invite?.invite_url ?? null);
        }
      }
      setLoading(false);
    })();
  }, [slug, user]);

  // Handle Stripe Checkout return
  useEffect(() => {
    if (!user || !mem) return;
    const url = new URL(window.location.href);
    const status = url.searchParams.get("checkout");
    const sessionId = url.searchParams.get("session_id");
    if (!status) return;
    url.searchParams.delete("checkout");
    url.searchParams.delete("session_id");
    window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
    if (status === "cancel") { toast.info("Checkout canceled"); return; }
    if (status === "success" && sessionId) {
      (async () => {
        const res = await verifyTierCheckout({ data: { sessionId } });
        if (!res.ok) { toast.error(res.reason); return; }
        toast.success(`Welcome to ${mem.name}!`);
        setMyTierId(res.tierId);
        setMemberCount((c) => c + 1);
        const { data: invite } = await supabase
          .from("membership_invites").select("invite_url").eq("membership_id", mem.id).maybeSingle();
        setInviteUrl(invite?.invite_url ?? null);
      })();
    }
  }, [user, mem]);

  const completeJoin = async (tier: Tier) => {
    if (!user || !mem) return;
    const { error } = await supabase.from("members").insert({ membership_id: mem.id, tier_id: tier.id, user_id: user.id });
    if (error) { toast.error(error.code === "23505" ? "You're already a member!" : error.message); return; }
    toast.success(`Welcome to ${mem.name}!`);
    setMyTierId(tier.id);
    setMemberCount((c) => c + 1);
    const { data: invite } = await supabase
      .from("membership_invites").select("invite_url").eq("membership_id", mem.id).maybeSingle();
    setInviteUrl(invite?.invite_url ?? null);
  };

  const launchTs = mem?.launch_at ? new Date(mem.launch_at).getTime() : null;
  const endTs = mem?.ends_at ? new Date(mem.ends_at).getTime() : null;
  const notLaunched = launchTs !== null && launchTs > now;
  const ended = endTs !== null && endTs <= now;
  const closed = notLaunched || ended;

  const join = async (tier: Tier) => {
    if (!user) { navigate({ to: "/auth" }); return; }
    if (!mem) return;
    if (notLaunched) { toast.info("This membership hasn't launched yet."); return; }
    if (ended) { toast.info("This membership has ended."); return; }
    setJoining(tier.id);
    if (tier.price_cents > 0) {
      try {
        const { url } = await createTierCheckout({ data: { tierId: tier.id } });
        if (!url) throw new Error("No checkout URL");
        window.location.href = url;
        return;
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not start checkout");
        setJoining(null);
        return;
      }
    }
    await completeJoin(tier);
    setJoining(null);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied — paste it in your Discord!");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  if (!mem) return null;

  const initial = mem.name.charAt(0).toUpperCase();
  const prices = tiers.map((t) => t.price_cents);
  const startingPrice = prices.length ? Math.min(...prices) : null;
  const paidPrices = prices.filter((c) => c > 0);
  const paidFrom = paidPrices.length ? Math.min(...paidPrices) : null;


  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <Link to="/"><SollyLogo /></Link>
        {user ? (
          <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">Dashboard</Link>
        ) : (
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">Sign in</Link>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-primary/30 bg-[linear-gradient(135deg,oklch(0.42_0.2_268/0.55),oklch(0.24_0.06_266/0.9)_55%,oklch(0.3_0.12_240/0.7))] p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-2xl font-black text-primary-foreground shadow-lg shadow-primary/40">{initial}</div>
                <div className="min-w-0">
                  <div className="truncate text-xs text-primary-foreground/70">solly.link/{mem.slug}</div>
                  <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{mem.name}</h1>
                </div>
              </div>
              {mem.tagline && <p className="mt-4 text-lg text-foreground/85">{mem.tagline}</p>}
              {mem.description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{mem.description}</p>}
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-background/40 px-3 py-1.5"><Users className="h-3.5 w-3.5" />{memberCount} member{memberCount === 1 ? "" : "s"}</span>
                {mem.discord_server_name && <span className="rounded-full bg-background/40 px-3 py-1.5">Discord: <span className="font-semibold">{mem.discord_server_name}</span></span>}
                <span className="rounded-full bg-background/40 px-3 py-1.5">{tiers.length} tier{tiers.length === 1 ? "" : "s"}</span>
              </div>
              {notLaunched && launchTs !== null && (
                <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl bg-primary/20 px-4 py-2 text-sm font-semibold">
                  <Rocket className="h-4 w-4" /> Launches in {countdown(launchTs, now)}
                  <span className="font-normal text-muted-foreground">· {fmtDate(mem.launch_at!)}</span>
                </div>
              )}
              {!notLaunched && ended && (
                <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl bg-destructive/15 px-4 py-2 text-sm font-semibold text-destructive">
                  <CalendarClock className="h-4 w-4" /> This membership ended on {fmtDate(mem.ends_at!)}
                </div>
              )}
              {!notLaunched && !ended && endTs !== null && (
                <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl bg-primary/20 px-4 py-2 text-sm font-semibold">
                  <CalendarClock className="h-4 w-4" /> Special membership · closes in {countdown(endTs, now)}
                  <span className="font-normal text-muted-foreground">· {fmtDate(mem.ends_at!)}</span>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {inviteUrl && inviteUrl.startsWith("https://") && (
                  <a href={inviteUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold">
                    <ExternalLink className="h-4 w-4" /> Open Discord server
                  </a>
                )}
                <button onClick={copyLink} className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/40 px-4 py-2 text-sm font-medium hover:bg-background/60">
                  <Copy className="h-4 w-4" /> Share
                </button>
              </div>
            </div>
            <aside className="grid content-start gap-3">
              <div className="rounded-2xl border border-border bg-background/50 p-5">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Starting at</div>
                <div className="mt-1 text-4xl font-bold">
                  {startingPrice === null ? "—" : startingPrice === 0 ? "Free" : `$${(startingPrice / 100).toFixed(0)}`}
                  {startingPrice !== null && startingPrice > 0 && <span className="text-sm font-normal text-muted-foreground">/mo</span>}
                </div>
                {startingPrice === 0 && paidFrom !== null && <div className="mt-1 text-xs text-muted-foreground">Paid tiers from ${(paidFrom / 100).toFixed(0)}/mo</div>}
              </div>
              <div className="rounded-2xl border border-border bg-background/50 p-5">
                <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-foreground"><CalendarClock className="h-3.5 w-3.5" /> Discord founded</div>
                <div className="mt-1 text-xl font-semibold">{mem.discord_founded_on ? fmtDay(mem.discord_founded_on) : "Not added yet"}</div>
              </div>
            </aside>
          </div>
        </section>

        {/* Tiers */}
        <div className="mt-10">
          <h2 className="text-xl font-semibold">Membership tiers</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tiers.map((t) => {
              const joined = myTierId === t.id;
              const price = t.price_cents === 0 ? "Free" : `$${(t.price_cents / 100).toFixed(0)}`;
              return (
                <div key={t.id} className={`relative rounded-2xl border p-6 transition hover:-translate-y-0.5 ${t.is_featured ? "border-primary bg-primary/15 shadow-[var(--shadow-glow)]" : "border-border bg-surface/60"}`}>
                  {t.is_featured && (
                    <div className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-foreground">
                      <Star className="h-3 w-3" fill="currentColor" /> POPULAR
                    </div>
                  )}
                  <h3 className="text-lg font-semibold">{t.name}</h3>
                  {t.description && <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>}
                  <div className="mt-4 text-3xl font-bold">
                    {price}{t.price_cents > 0 && <span className="text-sm font-normal text-muted-foreground">/mo</span>}
                  </div>
                  <ul className="mt-4 space-y-2 text-sm">
                    {t.perks.length === 0 && <li className="text-muted-foreground">No perks yet</li>}
                    {t.perks.map((p, i) => (
                      <li key={i} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span>{p}</span></li>
                    ))}
                  </ul>
                  <button
                    disabled={joined || joining === t.id || closed}
                    onClick={() => join(t)}
                    className={`mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      joined ? "bg-accent/20 text-accent cursor-default" :
                      closed ? "border border-border bg-surface/60 text-muted-foreground cursor-not-allowed" :
                      t.is_featured ? "btn-primary" :
                      "border border-border bg-surface hover:bg-muted"
                    }`}
                  >
                    {joined ? "✓ You're in" : notLaunched ? "Not launched yet" : ended ? "Closed" : joining === t.id ? "Joining…" : t.price_cents > 0 ? `Join for ${price}/mo` : "Join for free"}
                  </button>

                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-16 text-center text-xs text-muted-foreground">
          Powered by <Link to="/" className="font-semibold text-foreground hover:text-primary">Solly</Link> · Memberships for Discord communities
        </div>
      </main>
    </div>
  );
}

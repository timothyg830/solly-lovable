import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";
import { createPledgeCheckout, verifyPledge } from "@/lib/fundraiser-checkout.functions";
import { HeartHandshake, CalendarClock, Users, Check } from "lucide-react";

export const Route = createFileRoute("/f/$slug")({
  component: FundraiserPage,
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — fundraiser on Solly` },
      { name: "description", content: `Back the ${params.slug} fundraiser on Solly — pick a reward and help hit the goal.` },
      { property: "og:title", content: `${params.slug} on Solly` },
      { property: "og:description", content: "A goal-based fundraiser with rewards, powered by Solly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type Fund = {
  id: string; slug: string; title: string; tagline: string | null; description: string | null;
  category: string | null; goal_cents: number; currency: string; launch_at: string | null;
  ends_at: string | null; is_published: boolean; owner_id: string; business_name: string | null;
};
type Reward = { id: string; title: string; description: string | null; amount_cents: number; claim_limit: number | null; sort_order: number };

const money = (c: number) => `$${(c / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

function FundraiserPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const [fund, setFund] = useState<Fund | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [raised, setRaised] = useState(0);
  const [backers, setBackers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [custom, setCustom] = useState("25");

  const load = async () => {
    const { data } = await supabase
      .from("fundraisers")
      .select("id,slug,title,tagline,description,category,goal_cents,currency,launch_at,ends_at,is_published,owner_id,business_name")
      .eq("slug", slug)
      .maybeSingle();
    setFund(data ?? null);
    if (data) {
      const [r, stats] = await Promise.all([
        supabase.from("fundraiser_rewards").select("id,title,description,amount_cents,claim_limit,sort_order").eq("fundraiser_id", data.id).order("sort_order"),
        supabase.rpc("fundraiser_public_stats"),
      ]);
      setRewards(r.data ?? []);
      const row = (stats.data ?? []).find((s) => s.fundraiser_id === data.id);
      setRaised(row?.raised_cents ?? 0);
      setBackers(row?.backer_count ?? 0);
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, [slug]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("session_id");
    if (params.get("pledge") === "success" && sid && user) {
      verifyPledge({ data: { sessionId: sid } })
        .then((res) => {
          if (res.ok) { toast.success("Thanks for backing this project!"); void load(); }
          else toast.error(res.reason);
        })
        .catch(() => toast.error("Could not confirm your pledge"))
        .finally(() => window.history.replaceState({}, "", window.location.pathname));
    } else if (params.get("pledge") === "cancel") {
      toast.info("Pledge cancelled");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [user]);

  const back = async (rewardId: string | null, amountCents?: number) => {
    if (!user) { toast.error("Sign in to back this project"); return; }
    setBusy(rewardId ?? "custom");
    try {
      const res = await createPledgeCheckout({ data: { fundraiserId: fund!.id, rewardId, amountCents } });
      if (res.url) window.location.href = res.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout");
    } finally { setBusy(null); }
  };

  if (loading) return <div className="min-h-screen"><Nav /><div className="py-24 text-center text-sm text-muted-foreground">Loading…</div></div>;
  if (!fund) return <div className="min-h-screen"><Nav /><div className="py-24 text-center text-sm text-muted-foreground">Fundraiser not found. <Link to="/discover" className="text-primary hover:underline">Browse the directory →</Link></div></div>;

  const isOwner = user?.id === fund.owner_id;
  const pct = fund.goal_cents > 0 ? Math.min(100, Math.round((raised / fund.goal_cents) * 100)) : 0;
  const closed = fund.ends_at ? new Date(fund.ends_at) <= new Date() : false;
  const notLive = !fund.is_published || (fund.launch_at ? new Date(fund.launch_at) > new Date() : false);

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 py-12">
        {isOwner && !fund.is_published && (
          <div className="mb-6 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
            This fundraiser is a draft — only you can see it. Add your Stripe account and business details, then publish it to start collecting pledges.
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <HeartHandshake className="h-4 w-4 text-accent" /> Fundraiser
          {fund.category && <span className="rounded-full border border-border px-2 py-0.5">{fund.category}</span>}
        </div>
        <h1 className="mt-3 text-4xl font-black text-gradient">{fund.title}</h1>
        {fund.tagline && <p className="mt-2 text-lg text-muted-foreground">{fund.tagline}</p>}

        <div className="card-surface mt-8 rounded-2xl p-6">
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
            <span className="text-xl font-bold">{money(raised)}</span>
            <span className="text-muted-foreground">of {money(fund.goal_cents)} goal · {pct}%</span>
            <span className="inline-flex items-center gap-1 text-muted-foreground"><Users className="h-3 w-3" /> {backers} backers</span>
            {fund.ends_at && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <CalendarClock className="h-3 w-3" /> {closed ? "Closed" : `Ends ${new Date(fund.ends_at).toLocaleDateString()}`}
              </span>
            )}
          </div>
          {fund.business_name && <p className="mt-3 text-xs text-muted-foreground">Run by {fund.business_name} · payments handled by Stripe</p>}
        </div>

        {fund.description && (
          <section className="card-surface mt-6 rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">About this project</h2>
            <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{fund.description}</p>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Rewards</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {rewards.map((r) => (
              <div key={r.id} className="card-surface rounded-2xl p-5">
                <div className="text-2xl font-bold">{money(r.amount_cents)}</div>
                <div className="mt-1 font-semibold">{r.title}</div>
                {r.description && <p className="mt-2 text-sm text-muted-foreground">{r.description}</p>}
                {r.claim_limit && <p className="mt-2 text-xs text-muted-foreground">Limited to {r.claim_limit} backers</p>}
                <button
                  disabled={closed || notLive || busy === r.id}
                  onClick={() => back(r.id)}
                  className="btn-primary mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {busy === r.id ? "Opening checkout…" : closed ? "Closed" : notLive ? "Not live yet" : "Back this reward"}
                </button>
              </div>
            ))}
            <div className="card-surface rounded-2xl p-5">
              <div className="font-semibold">Pledge any amount</div>
              <p className="mt-2 text-sm text-muted-foreground">No reward — just support the project.</p>
              <div className="mt-4 flex items-center rounded-xl border border-border bg-surface">
                <span className="pl-3 text-sm text-muted-foreground">$</span>
                <input type="number" min="1" value={custom} onChange={(e) => setCustom(e.target.value)} className="w-full bg-transparent px-2 py-2.5 text-sm outline-none" />
              </div>
              <button
                disabled={closed || notLive || busy === "custom"}
                onClick={() => back(null, Math.round(parseFloat(custom || "0") * 100))}
                className="mt-3 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-muted disabled:opacity-60"
              >
                {busy === "custom" ? "Opening checkout…" : "Pledge"}
              </button>
            </div>
          </div>
        </section>

        <p className="mt-10 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Check className="h-3 w-3 text-accent" /> Anyone can back this — no membership required.
        </p>
      </main>
    </div>
  );
}

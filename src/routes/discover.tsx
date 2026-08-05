import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/Nav";
import { Search, Users, HeartHandshake, Sparkles, CalendarClock } from "lucide-react";

export const Route = createFileRoute("/discover")({
  component: Discover,
  head: () => ({
    meta: [
      { title: "Discover communities & fundraisers — Solly" },
      { name: "description", content: "Browse Discord memberships and fundraisers on Solly. Support creators you love — no membership required to explore or back a campaign." },
      { property: "og:title", content: "Discover on Solly" },
      { property: "og:description", content: "A public directory of Discord memberships and Kickstarter-style fundraisers you can support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type MemberRow = {
  id: string; slug: string; name: string; tagline: string | null; category: string | null;
  is_featured: boolean; launch_at: string | null; ends_at: string | null;
};
type FundRow = {
  id: string; slug: string; title: string; tagline: string | null; category: string | null;
  goal_cents: number; currency: string; ends_at: string | null;
};

const money = (c: number) => `$${(c / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

function Discover() {
  const [tab, setTab] = useState<"all" | "memberships" | "fundraisers">("all");
  const [q, setQ] = useState("");
  const [mems, setMems] = useState<MemberRow[]>([]);
  const [funds, setFunds] = useState<FundRow[]>([]);
  const [raised, setRaised] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [m, f] = await Promise.all([
        supabase
          .from("memberships")
          .select("id,slug,name,tagline,category,is_featured,launch_at,ends_at")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(60),
        supabase
          .from("fundraisers")
          .select("id,slug,title,tagline,category,goal_cents,currency,ends_at")
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(60),
      ]);
      setMems(m.data ?? []);
      setFunds(f.data ?? []);
      const stats = await supabase.rpc("fundraiser_public_stats");
      const map: Record<string, number> = {};
      for (const row of stats.data ?? []) map[row.fundraiser_id] = row.raised_cents;
      setRaised(map);
      setLoading(false);
    })();
  }, []);

  const term = q.trim().toLowerCase();
  const match = (...vals: (string | null)[]) =>
    !term || vals.some((v) => (v ?? "").toLowerCase().includes(term));

  const visibleMems = mems.filter((m) => match(m.name, m.tagline, m.category));
  const visibleFunds = funds.filter((f) => match(f.title, f.tagline, f.category));

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl px-6 py-14">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3 w-3 text-accent" /> Discovery boost
          </div>
          <h1 className="mt-5 text-4xl font-black text-gradient sm:text-5xl">Find something worth supporting</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
            You don't have to be a member of anything. Browse every public community and fundraiser on Solly and back the ones you love.
          </p>
        </div>

        <div className="mx-auto mt-8 flex max-w-xl items-center rounded-xl border border-border bg-surface px-4 focus-within:border-primary">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search communities, fundraisers, categories…"
            className="w-full bg-transparent px-3 py-3 text-sm outline-none"
          />
        </div>

        <div className="mt-6 flex justify-center gap-2">
          {(["all", "memberships", "fundraisers"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${tab === t ? "btn-primary" : "border border-border bg-surface text-muted-foreground hover:bg-muted"}`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-muted-foreground">Loading the directory…</div>
        ) : (
          <div className="mt-10 space-y-14">
            {tab !== "fundraisers" && (
              <section>
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <Users className="h-4 w-4" /> Memberships ({visibleMems.length})
                </h2>
                {visibleMems.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">No memberships match that search yet.</p>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleMems.map((m) => (
                      <Link
                        key={m.id}
                        to="/m/$slug"
                        params={{ slug: m.slug }}
                        className="card-surface rounded-2xl p-5 transition hover:border-primary"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl btn-primary text-sm font-bold">
                            {m.name.charAt(0).toUpperCase()}
                          </div>
                          {m.is_featured && (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">FEATURED</span>
                          )}
                        </div>
                        <div className="mt-4 font-semibold">{m.name}</div>
                        <div className="text-xs text-muted-foreground">solly.link/{m.slug}</div>
                        {m.tagline && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{m.tagline}</p>}
                        {m.category && (
                          <span className="mt-3 inline-block rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">{m.category}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab !== "memberships" && (
              <section>
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  <HeartHandshake className="h-4 w-4" /> Fundraisers ({visibleFunds.length})
                </h2>
                {visibleFunds.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    No live fundraisers yet.{" "}
                    <Link to="/fundraisers/new" className="font-semibold text-primary hover:underline">Start one →</Link>
                  </p>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleFunds.map((f) => {
                      const got = raised[f.id] ?? 0;
                      const pct = f.goal_cents > 0 ? Math.min(100, Math.round((got / f.goal_cents) * 100)) : 0;
                      return (
                        <Link
                          key={f.id}
                          to="/f/$slug"
                          params={{ slug: f.slug }}
                          className="card-surface rounded-2xl p-5 transition hover:border-accent"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                              <HeartHandshake className="h-4 w-4" />
                            </div>
                            {f.ends_at && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                                <CalendarClock className="h-3 w-3" />
                                {new Date(f.ends_at) > new Date() ? "Open" : "Closed"}
                              </span>
                            )}
                          </div>
                          <div className="mt-4 font-semibold">{f.title}</div>
                          {f.tagline && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{f.tagline}</p>}
                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">{money(got)} raised</span>
                            <span>{pct}% of {money(f.goal_cents)}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

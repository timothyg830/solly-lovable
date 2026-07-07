import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";
import { Plus, ExternalLink, Copy, Users, Bot, Blocks, BarChart3, Bell, Palette, Megaphone, Sparkles, Check, Crown, Zap, Shield, MessageSquare, Calendar, Gift, Trophy, Wallet, LineChart, HeadphonesIcon, Globe, Rocket } from "lucide-react";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

type Membership = {
  id: string; slug: string; name: string; tagline: string | null;
  discord_server_name: string | null; created_at: string;
};

function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    (async () => {
      const { data, error } = await supabase
        .from("memberships").select("id,slug,name,tagline,discord_server_name,created_at")
        .eq("owner_id", user.id).order("created_at", { ascending: false });
      if (error) toast.error(error.message);
      const list = (data ?? []) as Membership[];
      setMemberships(list);
      if (list.length) {
        const { data: mems } = await supabase.from("members").select("membership_id").in("membership_id", list.map((m) => m.id));
        const counts: Record<string, number> = {};
        (mems ?? []).forEach((r: { membership_id: string }) => { counts[r.membership_id] = (counts[r.membership_id] ?? 0) + 1; });
        setMemberCounts(counts);
      }
      setFetching(false);
    })();
  }, [user, loading, navigate]);

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/m/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied — paste it in your Discord server!");
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Your memberships</h1>
            <p className="mt-1 text-sm text-muted-foreground">Create tiers, stack perks, and share your Solly link.</p>
          </div>
          <Link to="/new" className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold">
            <Plus className="h-4 w-4" /> New membership
          </Link>
        </div>

        <div className="mt-8">
          {fetching ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0,1,2].map((i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-surface/60" />)}
            </div>
          ) : memberships.length === 0 ? (
            <div className="card-surface rounded-3xl p-12 text-center">
              <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary"><Plus className="h-6 w-6" /></div>
              <h2 className="text-xl font-semibold">Launch your first membership</h2>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Design your tiers, add the perks, and Solly gives you a link to share with your Discord community.</p>
              <Link to="/new" className="btn-primary mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold">Create membership</Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {memberships.map((m) => (
                <div key={m.id} className="card-surface rounded-2xl p-6">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">solly.link/{m.slug}</div>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3 w-3"/>{memberCounts[m.id] ?? 0}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{m.name}</h3>
                  {m.tagline && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{m.tagline}</p>}
                  {m.discord_server_name && <div className="mt-2 text-xs text-muted-foreground">Discord: {m.discord_server_name}</div>}
                  <div className="mt-4 flex gap-2">
                    <Link to="/m/$slug" params={{ slug: m.slug }} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-center text-xs font-medium hover:bg-muted">
                      <ExternalLink className="mx-auto inline h-3 w-3" /> View
                    </Link>
                    <button onClick={() => copyLink(m.slug)} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-muted">
                      <Copy className="mx-auto inline h-3 w-3" /> Copy link
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* More features */}
        <section className="mt-16">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold">Grow your community</h2>
              <p className="mt-1 text-sm text-muted-foreground">Tools, bots and apps to power up every Solly membership.</p>
            </div>
            <span className="hidden rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary sm:inline">6 new</span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Users, title: "Members", desc: "Browse everyone who joined, filter by tier, and reach out one-by-one." },
              { icon: Bot, title: "Solly Bot", desc: "Auto-assign Discord roles, welcome new members and post tier updates." },
              { icon: Blocks, title: "App marketplace", desc: "Plug in apps like Zapier, Notion, Beehiiv, YouTube and Twitch." },
              { icon: BarChart3, title: "Analytics", desc: "Track visits, conversion, churn and revenue for every tier." },
              { icon: Bell, title: "Announcements", desc: "Broadcast to members by email, DM or Discord channel in one click." },
              { icon: Palette, title: "Custom branding", desc: "Match your Solly page to your brand — colors, banner and logo." },
              { icon: Megaphone, title: "Discovery boost", desc: "Get featured in the Solly directory and pulled into search." },
              { icon: Calendar, title: "Events", desc: "Ticketed hangouts, AMAs and workshops right inside your Discord." },
              { icon: Gift, title: "Perks & rewards", desc: "Drops, giveaways and loyalty points that reward long-time members." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card-surface group rounded-2xl p-6 transition hover:border-primary/40">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Solly Stripe subscription */}
        <section className="mt-16">
          <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-surface to-accent/10 p-8 sm:p-12">
            <div className="absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-30 blur-2xl" />
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                  <Crown className="h-3.5 w-3.5" /> SOLLY STRIPE
                </div>
                <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Upgrade to Solly Stripe</h2>
                <p className="mt-2 text-muted-foreground">Everything a growing community needs — bots, apps, analytics and priority support in one plan.</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-black">$19<span className="text-base font-medium text-muted-foreground">/mo</span></div>
                <div className="text-xs text-muted-foreground">Billed monthly · Cancel anytime</div>
              </div>
            </div>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: Users, text: "Unlimited members & tiers" },
                { icon: Bot, text: "Solly Bot for Discord automation" },
                { icon: Blocks, text: "Full app marketplace access" },
                { icon: BarChart3, text: "Advanced analytics dashboard" },
                { icon: Palette, text: "Custom branding & domain" },
                { icon: Zap, text: "Instant Stripe payouts" },
                { icon: Shield, text: "Fraud & spam protection" },
                { icon: MessageSquare, text: "Priority email & DM support" },
                { icon: Calendar, text: "Events & ticketing built-in" },
                { icon: Gift, text: "Rewards & loyalty program" },
                { icon: Trophy, text: "Featured placement in directory" },
                { icon: LineChart, text: "Revenue & churn reports" },
                { icon: Rocket, text: "Early access to new features" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 rounded-xl bg-surface/60 p-3 text-sm">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent/20 text-accent">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{text}</span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="https://buy.stripe.com/test_bJeaEY3MteYZ2EM4Sw7g401"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
              >
                <Sparkles className="h-4 w-4" /> Subscribe with Stripe
              </a>
              <span className="text-xs text-muted-foreground">Secure checkout powered by Stripe · Test mode</span>
            </div>
          </div>
        </section>

        {/* Bots & apps quick strip */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold">Bots & apps</h2>
          <p className="mt-1 text-sm text-muted-foreground">One-click integrations you can drop into any membership.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Bot, name: "Solly Bot", tag: "Discord" },
              { icon: MessageSquare, name: "AutoDM", tag: "Messaging" },
              { icon: Wallet, name: "Stripe Payouts", tag: "Payments" },
              { icon: Globe, name: "Zapier", tag: "Automation" },
              { icon: HeadphonesIcon, name: "Support Inbox", tag: "Support" },
              { icon: Calendar, name: "Event Kit", tag: "Events" },
              { icon: Trophy, name: "Leaderboards", tag: "Engagement" },
              { icon: Rocket, name: "Growth AI", tag: "Marketing" },
            ].map(({ icon: Icon, name, tag }) => (
              <div key={name} className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-4 transition hover:border-primary/40 hover:bg-surface">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{name}</div>
                  <div className="text-xs text-muted-foreground">{tag}</div>
                </div>
                <button className="rounded-md border border-border px-2 py-1 text-[11px] font-medium hover:bg-muted">Add</button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

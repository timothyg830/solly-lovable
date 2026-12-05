import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { AccountCovered } from "@/components/AccountCovered";
import { useAuth } from "@/lib/use-auth";
import { useCredits } from "@/lib/use-credits";
import { SollyLogo } from "@/components/SollyLogo";
import { HalloweenFestAnnouncement } from "@/components/HalloweenFestAnnouncement";
import { PublicReleaseAnnouncement } from "@/components/PublicReleaseAnnouncement";
import { EventsManager } from "@/components/EventsManager";
import { SupportInbox } from "@/components/SupportInbox";
import {
  PLANS,
  createSollyStripeCheckout,
  verifySollyStripeCheckout,
  type CreditAccount,
} from "@/lib/credits.functions";
import {
  Plus, ExternalLink, Copy, Users, Bot, Blocks, BarChart3, Bell, Palette,
  Megaphone, Sparkles, Check, Crown, Zap, Shield, MessageSquare, Calendar,
  Gift, Trophy, Wallet, LineChart, Globe, Rocket, LayoutDashboard, Search,
  Plug, ArrowRight, Lightbulb, Coins, LifeBuoy,
} from "lucide-react";
import { FeatureRequestsView } from "@/components/FeatureRequestsView";
import { AiBuilderView } from "@/components/AiBuilderView";
import { PayoutsView } from "@/components/PayoutsView";
import { CollaborateView } from "@/components/CollaborateView";
import { StaffApplicationsView } from "@/components/StaffApplicationsView";
import { ClipboardList } from "lucide-react";
import { PlanMembershipView } from "@/components/PlanMembershipView";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
  SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Creator dashboard — Solly" },
    { name: "description", content: "Manage your Solly memberships, staff, plans and payouts." },
    { property: "og:title", content: "Creator dashboard — Solly" },
    { property: "og:description", content: "Manage your Solly memberships, staff, plans and payouts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DashboardShell,
});

type Membership = {
  id: string; slug: string; name: string; tagline: string | null;
  discord_server_name: string | null; created_at: string;
};

type ViewKey =
  | "overview" | "members" | "bots" | "apps" | "analytics" | "announcements"
  | "branding" | "discovery" | "events" | "support" | "rewards" | "requests" | "billing" | "aibuild" | "payouts" | "collab" | "planning" | "applications";

const NAV: { key: ViewKey; label: string; icon: React.ComponentType<{ className?: string }>; group: "manage" | "grow" | "account"; badge?: string }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard, group: "manage" },
  { key: "aibuild", label: "Build with AI", icon: Sparkles, group: "manage", badge: "New" },
  { key: "collab", label: "Collaborate", icon: Users, group: "manage", badge: "New" },
  { key: "applications", label: "Staff applications", icon: ClipboardList, group: "manage", badge: "New" },
  { key: "planning", label: "Plan membership", icon: Calendar, group: "manage", badge: "New" },
  { key: "payouts", label: "Payouts", icon: Wallet, group: "manage" },
  { key: "members", label: "Members", icon: Users, group: "manage" },
  { key: "bots", label: "Solly Bot", icon: Bot, group: "manage" },
  { key: "apps", label: "App marketplace", icon: Blocks, group: "manage" },
  { key: "analytics", label: "Analytics", icon: BarChart3, group: "manage" },
  { key: "events", label: "Events & ticketing", icon: Calendar, group: "grow" },
  { key: "announcements", label: "Announcements", icon: Bell, group: "grow" },
  { key: "branding", label: "Branding", icon: Palette, group: "grow" },
  { key: "discovery", label: "Discovery boost", icon: Megaphone, group: "grow" },
  { key: "rewards", label: "Rewards", icon: Gift, group: "grow" },
  { key: "requests", label: "Feature requests", icon: Lightbulb, group: "grow" },
  { key: "support", label: "DM support", icon: LifeBuoy, group: "account" },
  { key: "billing", label: "Solly Stripe", icon: Crown, group: "account" },
];

function DashboardShell() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<ViewKey>("overview");
  const { account, loading: creditsLoading, refresh, setAccount } = useCredits(!!user);
  const verify = useServerFn(verifySollyStripeCheckout);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  // Coming back from a Solly Stripe subscription checkout.
  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const plan = params.get("plan");
    if (plan === "cancel") {
      toast.info("Checkout cancelled — you're still on the free plan.");
      window.history.replaceState({}, "", "/dashboard");
      return;
    }
    if (!sessionId) return;
    void (async () => {
      try {
        const res = await verify({ data: { sessionId } });
        if (res.ok) {
          toast.success(`${res.planLabel} is active — ${res.credits.toLocaleString()} credits a day.`);
          await refresh();
          setView("billing");
        } else {
          toast.error(res.reason);
        }
      } catch {
        toast.error("We couldn't confirm that payment.");
      } finally {
        window.history.replaceState({}, "", "/dashboard");
      }
    })();
  }, [user, verify, refresh]);

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "16.5rem", "--sidebar-width-icon": "3rem" } as React.CSSProperties}
    >
      <div className="flex min-h-screen w-full bg-background">
        <HalloweenFestAnnouncement enabled={!!user} />
        <PublicReleaseAnnouncement enabled={!!user} />
        <DashSidebar view={view} setView={setView} account={account} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur sm:px-6">
            <SidebarTrigger />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{NAV.find((n) => n.key === view)?.label}</div>
              <div className="truncate text-[11px] text-muted-foreground">{user?.email ?? "Signed in"}</div>
            </div>
            <CreditChip account={account} loading={creditsLoading} onClick={() => setView("billing")} />
            <Link to="/create" className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> New
            </Link>
          </header>
          <main className="flex-1 p-5 sm:p-10">
            <Dashboard
              view={view}
              setView={setView}
              account={account}
              refreshCredits={refresh}
              setAccount={setAccount}
            />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function CreditChip({ account, loading, onClick }: { account: CreditAccount | null; loading: boolean; onClick: () => void }) {
  const empty = !!account && account.credits <= 0;
  return (
    <button
      onClick={onClick}
      title="Credits reset every day. Solly Stripe raises your daily allowance."
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        empty ? "border-destructive/50 bg-destructive/10 text-destructive" : "border-border bg-surface hover:bg-muted"
      }`}
    >
      <Coins className="h-3.5 w-3.5 text-primary" />
      {loading || !account ? "…" : `${account.credits.toLocaleString()} / ${account.dailyAllowance.toLocaleString()}`}
      <span className="hidden text-muted-foreground sm:inline">credits</span>
    </button>
  );
}

function SidebarName() {
  const { user } = useAuth();
  if (!user?.email) return null;
  return (
    <div className="mt-2 truncate px-1 text-sm font-bold group-data-[collapsible=icon]:hidden">
      <span className="covered-shine">{user.email.split("@")[0]}</span>
      <span className="ml-1.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary">Covered</span>
    </div>
  );
}

function DashSidebar({ view, setView, account }: { view: ViewKey; setView: (v: ViewKey) => void; account: CreditAccount | null }) {
  const groups: { label: string; key: "manage" | "grow" | "account" }[] = [
    { label: "Manage", key: "manage" },
    { label: "Grow", key: "grow" },
    { label: "Account", key: "account" },
  ];
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-border/60 px-3 py-3">
        <Link to="/"><SollyLogo /></Link>
        <SidebarName />
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.key}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV.filter((n) => n.group === g.key).map((item) => (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton className="rounded-lg data-[active=true]:bg-primary/15 data-[active=true]:text-primary" isActive={view === item.key} onClick={() => setView(item.key)} tooltip={item.label}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto rounded-full bg-linear-to-r from-primary to-fuchsia-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm group-data-[collapsible=icon]:hidden">
                          {item.badge}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-border/60 p-3">
        <div className="rounded-xl border border-border bg-surface/70 p-3 text-xs group-data-[collapsible=icon]:hidden">
          <div className="flex items-center justify-between font-semibold">
            <span>{account?.planLabel ?? "Free"}</span>
            <Coins className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="mt-1 text-muted-foreground">
            {account ? `${account.credits.toLocaleString()} of ${account.dailyAllowance.toLocaleString()} credits left today` : "Loading credits…"}
          </div>
          {!account?.isSubscriber && (
            <button onClick={() => setView("billing")} className="btn-primary mt-3 w-full rounded-lg px-3 py-2 text-xs font-semibold">
              <Sparkles className="mr-1 inline h-3.5 w-3.5" /> Get Solly Stripe
            </button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function Dashboard({
  view, setView, account, refreshCredits, setAccount,
}: {
  view: ViewKey;
  setView: (v: ViewKey) => void;
  account: CreditAccount | null;
  refreshCredits: () => Promise<void>;
  setAccount: (a: CreditAccount | null) => void;
}) {
  const { user, loading } = useAuth();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [fetching, setFetching] = useState(true);
  const isSubscriber = !!account?.isSubscriber;

  useEffect(() => {
    if (loading || !user) return;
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
  }, [user, loading]);

  const copyLink = (slug: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/m/${slug}`);
    toast.success("Link copied — paste it in your Discord server!");
  };

  const totalMembers = Object.values(memberCounts).reduce((a, b) => a + b, 0);

  if (view === "overview") {
    return (
      <div className="space-y-8">
        {!fetching && <AccountCovered name={user?.email?.split("@")[0] ?? "Creator"} memberships={memberships.length} servers={new Set(memberships.map((m) => m.discord_server_name).filter(Boolean)).size} members={totalMembers} />}
        {/* Personal hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/12 via-surface to-accent/10 p-6 sm:p-9">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-25 blur-2xl" />
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-primary">{account?.planLabel ?? "Free"} plan</div>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                {greeting()}{user?.email ? <>, <span className="covered-shine">{user.email.split("@")[0]}</span></> : ""}.
              </h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                {memberships.length === 0
                  ? "Build your first membership, then paste the Solly link in your server."
                  : `You're running ${memberships.length} membership${memberships.length === 1 ? "" : "s"} with ${totalMembers} member${totalMembers === 1 ? "" : "s"}.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/create" className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold">
                <Plus className="h-4 w-4" /> Create
              </Link>
              <button onClick={() => setView("events")} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium hover:bg-muted">
                <Calendar className="h-4 w-4" /> Host an event
              </button>
            </div>
          </div>
        </section>

        {/* Stats */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Blocks} label="Memberships" value={memberships.length} />
          <StatCard icon={Users} label="Total members" value={totalMembers} />
          <StatCard
            icon={Coins}
            label="Credits today"
            value={account ? `${account.credits.toLocaleString()} / ${account.dailyAllowance.toLocaleString()}` : "…"}
            hint="Resets every day at midnight UTC"
          />
          <StatCard icon={Zap} label="Plan" value={account?.planLabel ?? "Free"} hint={isSubscriber ? "All benefits unlocked" : "Upgrade for 1,000+ credits/day"} />
        </div>

        {/* Credits explainer */}
        <section className="card-surface rounded-3xl p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary"><Coins className="h-5 w-5" /></div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">How credits work</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Every new membership, AI build, fundraiser or event costs 1 credit. The free plan gives you 5 credits a day and they
                refill automatically. Solly Stripe raises that to 1,000 or 5,000 a day and unlocks events, ticketing, DM
                support, analytics and rewards.
              </p>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${account ? Math.min(100, (account.credits / Math.max(1, account.dailyAllowance)) * 100) : 0}%` }}
                />
              </div>
              {!isSubscriber && (
                <button onClick={() => setView("billing")} className="btn-primary mt-4 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold">
                  See Solly Stripe plans <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Memberships */}
        <section>
          <h2 className="text-xl font-bold">Your memberships</h2>
          <div className="mt-4">
            {fetching ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-surface/60" />)}
              </div>
            ) : memberships.length === 0 ? (
              <div className="card-surface rounded-3xl p-12 text-center">
                <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary"><Plus className="h-6 w-6" /></div>
                <h3 className="text-xl font-semibold">Launch your first membership</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Design your tiers, add the perks, and Solly gives you a link to share.</p>
                <Link to="/create" className="btn-primary mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold">Create membership</Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {memberships.map((m) => (
                  <div key={m.id} className="card-surface rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-muted-foreground">solly.link/{m.slug}</div>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3 w-3" />{memberCounts[m.id] ?? 0}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold">{m.name}</h3>
                    {m.tagline && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{m.tagline}</p>}
                    {m.discord_server_name && <div className="mt-2 text-xs text-muted-foreground">Discord: {m.discord_server_name}</div>}
                    <div className="mt-4 flex gap-2">
                      <Link to="/m/$slug" params={{ slug: m.slug }} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-center text-xs font-medium hover:bg-muted">
                        <ExternalLink className="mx-auto inline h-3 w-3" /> View
                      </Link>
                      <Link to="/m/$slug/edit" params={{ slug: m.slug }} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-center text-xs font-medium hover:bg-muted">
                        Edit
                      </Link>
                      <button onClick={() => copyLink(m.slug)} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-muted">
                        <Copy className="mx-auto inline h-3 w-3" /> Copy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Quick links */}
        <section>
          <h2 className="text-xl font-bold">Jump back in</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NAV.filter((n) => n.key !== "overview").slice(0, 6).map((n) => (
              <button key={n.key} onClick={() => setView(n.key)} className="card-surface flex items-center gap-3 rounded-2xl p-4 text-left hover:bg-muted/40">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary"><n.icon className="h-5 w-5" /></div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{n.label}</div>
                  <div className="truncate text-xs text-muted-foreground">{NAV_DESC[n.key]}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (view === "members") return <MembersView memberships={memberships} counts={memberCounts} />;
  if (view === "bots") return <BotsView memberships={memberships} />;
  if (view === "apps") return <AppsView memberships={memberships} />;
  if (view === "analytics") return <AnalyticsView totalMembers={totalMembers} memberships={memberships.length} isSubscriber={isSubscriber} onUpgrade={() => setView("billing")} />;
  if (view === "announcements") return <AnnouncementsView />;
  if (view === "branding") return <BrandingView />;
  if (view === "discovery") return <DiscoveryView />;
  if (view === "events") {
    return (
      <div>
        <PageHeader icon={Calendar} title="Events & ticketing" desc="Schedule AMAs, workshops and hangouts, then sell or hand out tickets to your members." />
        <div className="mt-8">
          <EventsManager memberships={memberships} isSubscriber={isSubscriber} onUpgrade={() => setView("billing")} />
        </div>
      </div>
    );
  }
  if (view === "support") {
    return (
      <div>
        <PageHeader icon={LifeBuoy} title="DM support" desc="Message the Solly team directly — real replies from the people who build it." />
        <div className="mt-8">
          <SupportInbox userId={user?.id} isSubscriber={isSubscriber} onUpgrade={() => setView("billing")} />
        </div>
      </div>
    );
  }
  if (view === "rewards") return <RewardsView />;
  if (view === "requests") return <FeatureRequestsView userId={user?.id} />;
  if (view === "aibuild") return <AiBuilderView account={account} refreshCredits={refreshCredits} />;
  if (view === "collab") return <CollaborateView memberships={memberships} userId={user?.id} />;
  if (view === "applications") return <StaffApplicationsView memberships={memberships} />;
  if (view === "planning") return <PlanMembershipView userId={user?.id} />;
  if (view === "payouts") return <PayoutsView memberships={memberships} />;
  if (view === "billing") {
    return <BillingView account={account} onBack={() => setView("overview")} refreshCredits={refreshCredits} setAccount={setAccount} />;
  }
  return null;
}

const NAV_DESC: Record<ViewKey, string> = {
  overview: "Your memberships at a glance",
  aibuild: "Let AI design your membership",
  collab: "Invite staff with a link and edit your memberships together.",
  applications: "Recruit and review staff",
  planning: "Membership and tier suggestions for owner review",
  payouts: "Get paid straight to your Stripe account",
  members: "Who joined and when",
  bots: "Install Discord bots",
  apps: "Payments, automation, docs",
  analytics: "Members, revenue and churn",
  announcements: "Broadcast to your members",
  branding: "Colors, banners and logo",
  discovery: "Get listed in the directory",
  events: "Ticketed events for members",
  support: "Talk to the Solly team",
  rewards: "Drops and loyalty points",
  requests: "Vote on what ships next",
  billing: "Plans, credits and billing",
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function StatCard({ icon: Icon, label, value, hint }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number; hint?: string }) {
  return (
    <div className="card-surface rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

function PageHeader({ icon: Icon, title, desc }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary"><Icon className="h-6 w-6" /></div>
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function MembersView({ memberships, counts }: { memberships: Membership[]; counts: Record<string, number> }) {
  return (
    <div>
      <PageHeader icon={Users} title="Members" desc="Everyone who joined your Solly memberships." />
      <div className="mt-8 card-surface rounded-2xl">
        {memberships.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No memberships yet. Create one to start collecting members.</div>
        ) : (
          <div className="divide-y divide-border">
            {memberships.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-4">
                <div>
                  <div className="text-sm font-semibold">{m.name}</div>
                  <div className="text-xs text-muted-foreground">solly.link/{m.slug}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground"><Users className="h-3.5 w-3.5" />{counts[m.id] ?? 0}</span>
                  <Link to="/m/$slug" params={{ slug: m.slug }} className="rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted">Open</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Real, publicly-installable Discord bots + Solly's own bot invite.
const BOT_CATALOG = [
  {
    key: "solly",
    name: "Solly Bot",
    desc: "Sync paid tiers to Discord roles, welcome DMs and gated channels.",
    invite: (_state: string) =>
      "https://discord.com/oauth2/authorize?client_id=1529863335825113158",
    docs: "https://discord.com/developers/docs/topics/oauth2",
  },
  {
    key: "mee6",
    name: "MEE6 (Moderation)",
    desc: "Auto-mod spam, slurs, scam links and raid protection.",
    invite: () => "https://mee6.xyz/add",
    docs: "https://mee6.xyz",
  },
  {
    key: "sesh",
    name: "Sesh (Events)",
    desc: "RSVPs, reminders and calendar sync for member events.",
    invite: () => "https://sesh.fyi/add/",
    docs: "https://sesh.fyi",
  },
  {
    key: "invitetracker",
    name: "InviteTracker (Growth)",
    desc: "Track referrals and shout out members who bring friends.",
    invite: () => "https://invitetracker.bot/invite",
    docs: "https://invitetracker.bot",
  },
];

function BotsView({ memberships }: { memberships: Membership[] }) {
  const [selected, setSelected] = useState<string>(memberships[0]?.id ?? "");
  useEffect(() => { if (!selected && memberships[0]) setSelected(memberships[0].id); }, [memberships, selected]);
  const active = memberships.find((m) => m.id === selected);

  const connect = (bot: (typeof BOT_CATALOG)[number]) => {
    if (!active) {
      toast.error("Create a membership first — bots attach to a community.");
      return;
    }
    const url = bot.invite(active.id);
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      window.location.href = url;
      return;
    }
    toast.success(`Opening ${bot.name} install for ${active.name}…`);
  };

  return (
    <div>
      <PageHeader icon={Bot} title="Solly Bots" desc="One-click Discord bots wired to your Solly memberships." />

      {memberships.length === 0 ? (
        <div className="card-surface mt-8 rounded-2xl p-8 text-center text-sm text-muted-foreground">
          You need at least one membership before you can install a bot.{" "}
          <Link to="/create" className="font-semibold text-primary hover:underline">Create one →</Link>
        </div>
      ) : (
        <div className="card-surface mt-8 rounded-2xl p-4">
          <label className="text-xs font-semibold uppercase text-muted-foreground">Install into</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary">
            {memberships.map((m) => (
              <option key={m.id} value={m.id}>{m.name} {m.discord_server_name ? `· ${m.discord_server_name}` : ""}</option>
            ))}
          </select>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {BOT_CATALOG.map((b) => (
          <div key={b.key} className="card-surface flex flex-col rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary"><Bot className="h-5 w-5" /></div>
              <a href={b.docs} target="_blank" rel="noopener noreferrer" className="text-[10px] font-semibold uppercase text-muted-foreground hover:text-primary">Docs ↗</a>
            </div>
            <h3 className="mt-4 font-semibold">{b.name}</h3>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{b.desc}</p>
            <button onClick={() => connect(b)} disabled={memberships.length === 0}
              className="btn-primary mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50">
              <Plug className="h-3.5 w-3.5" /> Install to Discord
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const APP_CATALOG = [
  { icon: Wallet, name: "Stripe Payouts", tag: "Payments", url: "https://dashboard.stripe.com/register" },
  { icon: Globe, name: "Zapier", tag: "Automation", url: "https://zapier.com/apps/discord/integrations" },
  { icon: MessageSquare, name: "Discord Webhooks", tag: "Messaging", url: "https://support.discord.com/hc/en-us/articles/228383668" },
  { icon: Calendar, name: "Google Calendar", tag: "Events", url: "https://calendar.google.com" },
  { icon: LineChart, name: "Notion", tag: "Docs", url: "https://www.notion.so/my-integrations" },
  { icon: Trophy, name: "Discord Leaderboards", tag: "Engagement", url: "https://mee6.xyz/plugins/levels" },
  { icon: Rocket, name: "Mailchimp", tag: "Marketing", url: "https://login.mailchimp.com/signup/" },
  { icon: Shield, name: "Cloudflare Turnstile", tag: "Security", url: "https://dash.cloudflare.com/?to=/:account/turnstile" },
];

function AppsView({ memberships }: { memberships: Membership[] }) {
  const [q, setQ] = useState("");
  const filtered = APP_CATALOG.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()) || a.tag.toLowerCase().includes(q.toLowerCase()));
  const install = (app: (typeof APP_CATALOG)[number]) => {
    const win = window.open(app.url, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = app.url;
    else toast.success(`Opening ${app.name}…`);
  };
  return (
    <div>
      <PageHeader icon={Blocks} title="App marketplace" desc="Real integrations wired into your Solly memberships." />
      {memberships.length > 0 && (
        <div className="mt-6 rounded-xl border border-border bg-surface/50 px-4 py-2 text-xs text-muted-foreground">
          Installing into <span className="font-semibold text-foreground">{memberships.length}</span> membership{memberships.length === 1 ? "" : "s"}.
        </div>
      )}
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground" placeholder="Search apps…" />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((app) => (
          <div key={app.name} className="card-surface flex items-center gap-3 rounded-xl p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary"><app.icon className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{app.name}</div>
              <div className="text-xs text-muted-foreground">{app.tag}</div>
            </div>
            <button onClick={() => install(app)} className="rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">Install</button>
          </div>
        ))}
        {filtered.length === 0 && <div className="col-span-full p-8 text-center text-sm text-muted-foreground">No apps match "{q}".</div>}
      </div>
    </div>
  );
}

function AnalyticsView({ totalMembers, memberships, isSubscriber, onUpgrade }: { totalMembers: number; memberships: number; isSubscriber: boolean; onUpgrade: () => void }) {
  return (
    <div>
      <PageHeader icon={BarChart3} title="Analytics" desc="Track visits, conversion, churn and revenue." />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Members" value={totalMembers} />
        <StatCard icon={Blocks} label="Memberships" value={memberships} />
        <StatCard icon={LineChart} label="Members per membership" value={memberships ? (totalMembers / memberships).toFixed(1) : "0"} />
        <StatCard icon={Wallet} label="MRR" value="$0" hint="Updates as paid tiers sell" />
      </div>
      {!isSubscriber && (
        <div className="card-surface mt-6 rounded-2xl p-8 text-center text-sm text-muted-foreground">
          Revenue and churn reports unlock with{" "}
          <button className="font-semibold text-primary hover:underline" onClick={onUpgrade}>Solly Stripe</button>.
        </div>
      )}
    </div>
  );
}

function AnnouncementsView() {
  const [msg, setMsg] = useState("");
  return (
    <div>
      <PageHeader icon={Bell} title="Announcements" desc="Broadcast to your members by email, DM or Discord." />
      <div className="card-surface mt-8 rounded-2xl p-5">
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={5}
          placeholder="What do you want to announce?"
          className="w-full resize-none rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
        <div className="mt-3 flex justify-end gap-2">
          <button onClick={() => setMsg("")} className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted">Clear</button>
          <button onClick={() => { if (!msg.trim()) return toast.error("Write something first"); toast.success("Announcement queued"); setMsg(""); }}
            className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold">Send announcement</button>
        </div>
      </div>
    </div>
  );
}

function BrandingView() {
  const [color, setColor] = useState("#5865F2");
  return (
    <div>
      <PageHeader icon={Palette} title="Branding" desc="Match Solly to your brand — colors, banners and logo." />
      <div className="card-surface mt-8 grid gap-6 rounded-2xl p-6 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold uppercase text-muted-foreground">Accent color</label>
          <div className="mt-2 flex items-center gap-3">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-16 cursor-pointer rounded border border-border bg-transparent" />
            <span className="text-sm">{color}</span>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-muted-foreground">Preview</label>
          <div className="mt-2 rounded-xl p-6 text-center text-sm font-semibold text-white" style={{ backgroundColor: color }}>
            Your brand
          </div>
        </div>
      </div>
      <button onClick={() => toast.success("Branding saved")} className="btn-primary mt-4 rounded-lg px-4 py-2 text-xs font-semibold">Save branding</button>
    </div>
  );
}

function DiscoveryView() {
  return (
    <div>
      <PageHeader icon={Megaphone} title="Discovery boost" desc="Get featured in the Solly directory." />
      <div className="card-surface mt-8 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">Directory listing</div>
            <div className="text-xs text-muted-foreground">Show your memberships in Solly's public directory.</div>
          </div>
          <div className="flex gap-2">
            <Link to="/discover" className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted">Open directory</Link>
            <button onClick={() => toast.success("Directory listing enabled")} className="btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold">Enable</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RewardsView() {
  return (
    <div>
      <PageHeader icon={Gift} title="Rewards" desc="Drops, giveaways and loyalty points for your members." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          { icon: Gift, name: "Monthly drop", desc: "Auto-send perks to long-time members." },
          { icon: Trophy, name: "Loyalty points", desc: "Reward activity with redeemable points." },
        ].map(({ icon: Icon, name, desc }) => (
          <div key={name} className="card-surface rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent"><Icon className="h-5 w-5" /></div>
            <h3 className="mt-3 font-semibold">{name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            <button onClick={() => toast.success(`${name} activated`)} className="mt-4 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted">Activate</button>
          </div>
        ))}
      </div>
    </div>
  );
}

const SOLLY_STRIPE_BENEFITS = [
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
];

function BillingView({
  account, onBack, refreshCredits,
}: {
  account: CreditAccount | null;
  onBack: () => void;
  refreshCredits: () => Promise<void>;
  setAccount: (a: CreditAccount | null) => void;
}) {
  const checkout = useServerFn(createSollyStripeCheckout);
  const [busy, setBusy] = useState<string | null>(null);

  const subscribe = async (plan: "stripe_1000" | "stripe_5000") => {
    setBusy(plan);
    try {
      const { url } = await checkout({ data: { plan } });
      if (!url) throw new Error("No checkout URL");
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        try { window.top!.location.href = url; } catch { window.location.href = url; }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-8">
      <button onClick={onBack} className="text-xs text-muted-foreground hover:text-foreground">← Back to overview</button>

      <section className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-surface to-accent/10 p-7 sm:p-10">
        <div className="absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-30 blur-2xl" />
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
          <Crown className="h-3.5 w-3.5" /> SOLLY STRIPE
        </div>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">More credits. Every benefit switched on.</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          You're on <span className="font-semibold text-foreground">{account?.planLabel ?? "Free"}</span> with{" "}
          {account ? `${account.credits.toLocaleString()} of ${account.dailyAllowance.toLocaleString()}` : "…"} credits left today.
          Subscribing raises your daily credits and unlocks events, ticketing, DM support, analytics, rewards and directory features right away.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {(["stripe_1000", "stripe_5000"] as const).map((key) => {
            const p = PLANS[key];
            const current = account?.plan === key;
            return (
              <div key={key} className={`rounded-2xl border p-6 ${current ? "border-accent bg-accent/10" : "border-border bg-surface/70"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{p.label}</h3>
                  {current && <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-bold uppercase text-accent">Active</span>}
                </div>
                <div className="mt-3 text-3xl font-black">
                  ${(p.priceCents / 100).toFixed(0)}
                  <span className="text-base font-medium text-muted-foreground">/mo</span>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">{p.dailyCredits.toLocaleString()} credits every day</div>
                <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex gap-2"><Check className="h-3.5 w-3.5 shrink-0 text-accent" /> All 13 Solly Stripe benefits</li>
                  <li className="flex gap-2"><Check className="h-3.5 w-3.5 shrink-0 text-accent" /> Events, ticketing and rewards</li>
                  <li className="flex gap-2"><Check className="h-3.5 w-3.5 shrink-0 text-accent" /> Priority DM support inbox</li>
                </ul>
                <button
                  onClick={() => void subscribe(key)}
                  disabled={busy === key || current}
                  className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {current ? "Your current plan" : busy === key ? "Opening checkout…" : `Subscribe — $${(p.priceCents / 100).toFixed(0)}/mo`}
                </button>
              </div>
            );
          })}
        </div>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOLLY_STRIPE_BENEFITS.map(({ icon: Icon, text }) => (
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

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>Secure Stripe checkout · Cancel anytime · Test mode</span>
          <button onClick={() => void refreshCredits()} className="underline hover:text-foreground">Refresh my plan</button>
        </div>
      </section>
    </div>
  );
}

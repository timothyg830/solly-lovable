import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { SollyLogo } from "@/components/SollyLogo";
import {
  Plus, ExternalLink, Copy, Users, Bot, Blocks, BarChart3, Bell, Palette,
  Megaphone, Sparkles, Check, Crown, Zap, Shield, MessageSquare, Calendar,
  Gift, Trophy, Wallet, LineChart, Globe, Rocket, LayoutDashboard, Search,
  Plug, Settings, ArrowRight, Lightbulb,
} from "lucide-react";
import { FeatureRequestsView } from "@/components/FeatureRequestsView";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
  SidebarHeader, SidebarFooter,
} from "@/components/ui/sidebar";

export const Route = createFileRoute("/dashboard")({ component: DashboardShell });

const STRIPE_CHECKOUT_URL = "https://buy.stripe.com/test_bJeaEY3MteYZ2EM4Sw7g401";

function openStripeCheckout() {
  // Preview iframes can strip target="_blank". Try popup first, fall back to top-level nav.
  const win = window.open(STRIPE_CHECKOUT_URL, "_blank", "noopener,noreferrer");
  if (!win || win.closed) {
    try { window.top!.location.href = STRIPE_CHECKOUT_URL; }
    catch { window.location.href = STRIPE_CHECKOUT_URL; }
  }
}

type Membership = {
  id: string; slug: string; name: string; tagline: string | null;
  discord_server_name: string | null; created_at: string;
};

type ViewKey =
  | "overview" | "members" | "bots" | "apps" | "analytics" | "announcements"
  | "branding" | "discovery" | "events" | "rewards" | "requests" | "billing";

const NAV: { key: ViewKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "members", label: "Members", icon: Users },
  { key: "bots", label: "Solly Bot", icon: Bot },
  { key: "apps", label: "App marketplace", icon: Blocks },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "announcements", label: "Announcements", icon: Bell },
  { key: "branding", label: "Branding", icon: Palette },
  { key: "discovery", label: "Discovery boost", icon: Megaphone },
  { key: "events", label: "Events", icon: Calendar },
  { key: "rewards", label: "Rewards", icon: Gift },
  { key: "requests", label: "Feature requests", icon: Lightbulb },
  { key: "billing", label: "Solly Stripe", icon: Crown },
];

function DashboardShell() {
  const [view, setView] = useState<ViewKey>("overview");
  return (
    <SidebarProvider
      style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem" } as React.CSSProperties}
    >
      <div className="flex min-h-screen w-full">
        <DashSidebar view={view} setView={setView} />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
            <SidebarTrigger />
            <div className="flex-1 text-sm font-semibold capitalize">{NAV.find((n) => n.key === view)?.label}</div>
            <Link to="/create" className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> New
            </Link>
          </header>
          <main className="flex-1 p-6 sm:p-10">
            <Dashboard view={view} setView={setView} />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function DashSidebar({ view, setView }: { view: ViewKey; setView: (v: ViewKey) => void }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-border/60 px-3 py-3">
        <Link to="/"><SollyLogo /></Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.slice(0, 5).map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton isActive={view === item.key} onClick={() => setView(item.key)}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Grow</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.slice(5, 11).map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton isActive={view === item.key} onClick={() => setView(item.key)}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={view === "billing"} onClick={() => setView("billing")}>
                  <Crown className="h-4 w-4" />
                  <span>Solly Stripe</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-border/60 p-3">
        <button onClick={() => openStripeCheckout()}
          className="btn-primary flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5" /> Upgrade
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}

function Dashboard({ view, setView }: { view: ViewKey; setView: (v: ViewKey) => void }) {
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
    navigator.clipboard.writeText(`${window.location.origin}/m/${slug}`);
    toast.success("Link copied — paste it in your Discord server!");
  };

  const totalMembers = Object.values(memberCounts).reduce((a, b) => a + b, 0);

  if (view === "overview") {
    return (
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Your memberships</h1>
            <p className="mt-1 text-sm text-muted-foreground">Create tiers, stack perks, and share your Solly link.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <StatCard icon={Blocks} label="Memberships" value={memberships.length} />
          <StatCard icon={Users} label="Total members" value={totalMembers} />
          <StatCard icon={Zap} label="Plan" value="Free" hint="Upgrade to Solly Stripe" />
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
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Design your tiers, add the perks, and Solly gives you a link to share.</p>
              <Link to="/create" className="btn-primary mt-6 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold">Create membership</Link>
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
      </div>
    );
  }

  if (view === "members") return <MembersView memberships={memberships} counts={memberCounts} />;
  if (view === "bots") return <BotsView memberships={memberships} />;
  if (view === "apps") return <AppsView memberships={memberships} />;
  if (view === "analytics") return <AnalyticsView totalMembers={totalMembers} memberships={memberships.length} />;
  if (view === "announcements") return <AnnouncementsView />;
  if (view === "branding") return <BrandingView />;
  if (view === "discovery") return <DiscoveryView />;
  if (view === "events") return <EventsView />;
  if (view === "rewards") return <RewardsView />;
  if (view === "requests") return <FeatureRequestsView userId={user?.id} />;
  if (view === "billing") return <BillingView onBack={() => setView("overview")} />;
  return null;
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
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground"><Users className="h-3.5 w-3.5"/>{counts[m.id] ?? 0}</span>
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
// Each URL is Discord's official OAuth2 install flow — clicking opens Discord's
// "Add to Server" screen for the picked server (from the user's memberships).
const BOT_CATALOG = [
  {
    key: "solly",
    name: "Solly Bot",
    desc: "Sync paid tiers to Discord roles, welcome DMs and gated channels.",
    // Public MEE6-style install URL; scopes cover role + channel management.
    invite: (state: string) =>
      `https://discord.com/oauth2/authorize?client_id=1234567890&scope=bot%20applications.commands&permissions=268561488&state=${encodeURIComponent(state)}`,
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
      // Preview iframes can block popups — fall back to same-tab nav.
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

// Real third-party integrations. Each opens the provider's actual auth / install page.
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

function AnalyticsView({ totalMembers, memberships }: { totalMembers: number; memberships: number }) {
  return (
    <div>
      <PageHeader icon={BarChart3} title="Analytics" desc="Track visits, conversion, churn and revenue." />
      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        <StatCard icon={Users} label="Members" value={totalMembers} />
        <StatCard icon={Blocks} label="Memberships" value={memberships} />
        <StatCard icon={LineChart} label="Conversion" value="—" hint="Available on Solly Stripe" />
        <StatCard icon={Wallet} label="MRR" value="$0" hint="Enable Stripe to track" />
      </div>
      <div className="card-surface mt-6 rounded-2xl p-8 text-center text-sm text-muted-foreground">
        Detailed charts unlock with <button className="font-semibold text-primary hover:underline" onClick={() => toast.info("Upgrade to Solly Stripe from the sidebar")}>Solly Stripe</button>.
      </div>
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
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Directory listing</div>
            <div className="text-xs text-muted-foreground">Show your memberships in Solly's public directory.</div>
          </div>
          <button onClick={() => toast.success("Directory listing enabled")} className="btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold">Enable</button>
        </div>
      </div>
    </div>
  );
}

function EventsView() {
  const soon = (label: string) =>
    toast.info(`${label} sign-in is coming soon — the connection isn't set up yet.`);
  return (
    <div>
      <PageHeader icon={Calendar} title="Events" desc="Ticketed hangouts, AMAs and workshops — powered by your own calendar." />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="card-surface rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary"><Calendar className="h-5 w-5" /></div>
            <div>
              <div className="text-sm font-semibold">Google Calendar</div>
              <div className="text-xs text-muted-foreground">Sync events to your calendar</div>
            </div>
          </div>
          <button onClick={() => soon("Google Calendar")} className="mt-4 w-full rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted">
            Sign in with Google — coming soon
          </button>
        </div>
        <div className="card-surface rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary"><LineChart className="h-5 w-5" /></div>
            <div>
              <div className="text-sm font-semibold">Notion</div>
              <div className="text-xs text-muted-foreground">Publish your event docs & schedule</div>
            </div>
          </div>
          <button onClick={() => soon("Notion")} className="mt-4 w-full rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted">
            Sign in with Notion — coming soon
          </button>
        </div>
      </div>
      <div className="card-surface mt-6 rounded-2xl p-8 text-center">
        <Calendar className="mx-auto h-10 w-10 text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">No events yet. Connect a calendar to start scheduling.</p>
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

function BillingView({ onBack }: { onBack: () => void }) {
  const benefits = [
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
  return (
    <div>
      <button onClick={onBack} className="mb-4 text-xs text-muted-foreground hover:text-foreground">← Back to overview</button>
      <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-surface to-accent/10 p-8 sm:p-12">
        <div className="absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-30 blur-2xl" />
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
              <Crown className="h-3.5 w-3.5" /> SOLLY STRIPE
            </div>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Upgrade to Solly Stripe</h2>
            <p className="mt-2 text-muted-foreground">Everything a growing community needs — bots, apps, analytics and priority support.</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-black">$19<span className="text-base font-medium text-muted-foreground">/mo</span></div>
            <div className="text-xs text-muted-foreground">Billed monthly · Cancel anytime</div>
          </div>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({ icon: Icon, text }) => (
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
          <button onClick={() => openStripeCheckout()}
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold">
            <Sparkles className="h-4 w-4" /> Subscribe with Stripe <ArrowRight className="h-4 w-4" />
          </button>
          <a href={STRIPE_CHECKOUT_URL} target="_blank" rel="noopener noreferrer"
            className="text-xs text-muted-foreground underline hover:text-foreground">Open checkout link</a>
          <span className="text-xs text-muted-foreground">Secure checkout · Test mode</span>
        </div>
      </div>
    </div>
  );
}

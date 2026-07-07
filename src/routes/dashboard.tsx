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
      </main>
    </div>
  );
}

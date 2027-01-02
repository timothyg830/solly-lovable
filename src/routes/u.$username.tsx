import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ExternalLink, Server, Link2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/Nav";
import { AccountCovered } from "@/components/AccountCovered";
import { SiteFooter } from "@/components/SiteFooter";
import { SOCIALS, bannerBg, safeUrl, type CustomLink } from "@/lib/creator-profile";

export const Route = createFileRoute("/u/$username")({
  component: CreatorProfile,
  head: ({ params }) => ({
    meta: [
      { title: `${params.username} — Creator on DisMembership` },
      { name: "description", content: `See the Discord servers and memberships ${params.username} runs on DisMembership, plus their socials and links.` },
      { property: "og:title", content: `${params.username} on DisMembership` },
      { property: "og:description", content: `Discord servers, memberships and links from ${params.username}.` },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type Profile = {
  id: string; username: string | null; display_name: string | null; bio: string | null; avatar_url: string | null;
  social_links: Record<string, string>; custom_links: CustomLink[]; accent_color: string; banner_style: string; banner_url: string | null;
};
type Mem = { id: string; slug: string; name: string; tagline: string | null; discord_server_name: string | null };

function CreatorProfile() {
  const { username } = Route.useParams();
  const [p, setP] = useState<Profile | null>(null);
  const [mems, setMems] = useState<Mem[]>([]);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("profiles")
        .select("id,username,display_name,bio,avatar_url,social_links,custom_links,accent_color,banner_style,banner_url")
        .eq("username", username).maybeSingle();
      if (!data) { setState("missing"); return; }
      setP(data as unknown as Profile);
      const { data: ms } = await supabase.from("memberships")
        .select("id,slug,name,tagline,discord_server_name").eq("owner_id", data.id).order("created_at", { ascending: false });
      setMems(ms ?? []);
      setState("ok");
    })();
  }, [username]);

  if (state !== "ok" || !p) {
    return (
      <div className="min-h-screen"><Nav />
        <main className="mx-auto max-w-3xl px-6 py-24 text-center text-sm text-muted-foreground">
          {state === "loading" ? "Loading profile…" : <>No creator called @{username}. <Link to="/discover" className="text-primary">Discover creators →</Link></>}
        </main>
      </div>
    );
  }

  const accent = p.accent_color || "#5865F2";
  const servers = Array.from(new Set(mems.map((m) => m.discord_server_name).filter(Boolean))) as string[];
  const socials = SOCIALS.map((s) => ({ ...s, url: safeUrl(p.social_links?.[s.key] ?? "") })).filter((s) => s.url);
  const links = (Array.isArray(p.custom_links) ? p.custom_links : []).map((l) => ({ ...l, url: safeUrl(l.url) })).filter((l) => l.url);

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="h-44 w-full sm:h-56" style={{ background: p.banner_url ? `center / cover no-repeat url("${p.banner_url}")` : bannerBg(p.banner_style, accent) }} />
      <main className="mx-auto -mt-16 max-w-3xl px-6 pb-16">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
          {p.avatar_url
            ? <img src={p.avatar_url} alt={`${p.display_name ?? p.username} avatar`} className="h-28 w-28 rounded-3xl border-4 border-background object-cover" />
            : <div className="flex h-28 w-28 items-center justify-center rounded-3xl border-4 border-background bg-surface text-3xl font-bold uppercase">{(p.username ?? "S")[0]}</div>}
          <div className="pb-1">
            <h1 className="text-3xl font-bold">{p.display_name || p.username}</h1>
            <p className="text-sm text-muted-foreground">@{p.username}</p>
          </div>
        </div>
        {p.bio && <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{p.bio}</p>}

        {socials.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {socials.map((s) => (
              <a key={s.key} href={s.url!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted">
                {s.label} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}

        {links.length > 0 && (
          <section className="mt-8 space-y-2">
            {links.map((l, i) => (
              <a key={i} href={l.url!} target="_blank" rel="noopener noreferrer" className="card-surface flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-semibold hover:bg-muted/40" style={{ borderColor: `${accent}66` }}>
                <Link2 className="h-4 w-4" style={{ color: accent }} />
                <span className="flex-1">{l.label || l.url}</span>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </a>
            ))}
          </section>
        )}

        <div className="mt-10"><AccountCovered name={p.display_name || p.username || "Creator"} memberships={mems.length} servers={servers.length} /></div>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Discord servers ({servers.length})</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {servers.length === 0 && <p className="text-sm text-muted-foreground">No servers connected yet.</p>}
            {servers.map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm"><Server className="h-4 w-4" style={{ color: accent }} /> {s}</span>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Memberships</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {mems.length === 0 && <p className="text-sm text-muted-foreground">No memberships yet.</p>}
            {mems.map((m) => (
              <Link key={m.id} to="/m/$slug" params={{ slug: m.slug }} className="card-surface rounded-2xl p-5 hover:bg-muted/40">
                <div className="font-semibold">{m.name}</div>
                {m.tagline && <p className="mt-1 text-xs text-muted-foreground">{m.tagline}</p>}
                {m.discord_server_name && <p className="mt-3 text-xs" style={{ color: accent }}>{m.discord_server_name}</p>}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

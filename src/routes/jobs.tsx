import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { jobs, jobLevels, jobTeams, applyMailto, JOBS_CONTACT_EMAIL } from "@/lib/jobs";
import { JobApplicationForm } from "@/components/JobApplicationForm";
import { Globe2, Mail, Search, Clock, Banknote } from "lucide-react";

const title = "Jobs at Solly — 88 remote roles across product, payments and community";
const description =
  "Solly is remote-first. Browse all 88 open remote roles — engineering, design, payments, community, support and growth — and apply straight to Timothy.";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JobsPage,
});

function JobsPage() {
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("All");
  const [level, setLevel] = useState("All");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return jobs.filter((j) => {
      if (team !== "All" && j.team !== team) return false;
      if (level !== "All" && j.level !== level) return false;
      if (!needle) return true;
      return (
        j.title.toLowerCase().includes(needle) ||
        j.team.toLowerCase().includes(needle) ||
        j.blurb.toLowerCase().includes(needle) ||
        j.tags.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [q, team, level]);

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      active ? "border-primary bg-primary/15 text-primary" : "border-border bg-surface text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-6 pt-16 pb-24">
        <div className="text-sm font-semibold uppercase tracking-widest text-primary">Solly Remotely</div>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-gradient sm:text-5xl">
          {jobs.length} remote roles. One team, no offices.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Every job at Solly is remote. Work from your own room, your own hours, and the same Discord server the rest of
          us are in. You will hear back from a person — me — not a form.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card-surface rounded-2xl p-5">
            <Globe2 className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-sm font-semibold">Remote, everywhere</h2>
            <p className="mt-1 text-xs text-muted-foreground">Any time zone. Async by default, with optional community hours.</p>
          </div>
          <div className="card-surface rounded-2xl p-5">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-sm font-semibold">Fast, human process</h2>
            <p className="mt-1 text-xs text-muted-foreground">A reply, a chat, a small paid trial task, then an offer.</p>
          </div>
          <div className="card-surface rounded-2xl p-5">
            <Banknote className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-sm font-semibold">Clear pay bands</h2>
            <p className="mt-1 text-xs text-muted-foreground">Ranges are on every listing. Interns are paid, always.</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-12 space-y-4">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search 88 roles — try 'Stripe', 'design', 'community'"
              aria-label="Search roles"
              className="w-full rounded-xl border border-border bg-surface py-3 pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setTeam("All")} className={chip(team === "All")}>All teams</button>
            {jobTeams.map((t) => (
              <button key={t} onClick={() => setTeam(t)} className={chip(team === t)}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setLevel("All")} className={chip(level === "All")}>Every level</button>
            {jobLevels.map((l) => (
              <button key={l} onClick={() => setLevel(l)} className={chip(level === l)}>{l}</button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {jobs.length} roles
          </p>
        </div>

        {/* Listings */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((j) => (
            <article key={j.id} className="card-surface flex flex-col rounded-2xl p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold">{j.title}</h2>
                <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-accent">
                  Remote
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{j.team} · {j.hours}</p>
              <p className="mt-3 text-sm text-muted-foreground">{j.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {j.tags.map((t) => (
                  <span key={t} className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">{t}</span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{j.salary}</span>
                <a href={applyMailto(j)} className="btn-primary inline-flex rounded-lg px-4 py-2 text-xs font-semibold">
                  Apply
                </a>
              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-10 rounded-2xl border border-border bg-surface/60 p-6 text-sm text-muted-foreground">
            No roles match that yet. Email me anyway — tell me what you would build for community owners.
          </p>
        )}

        <JobApplicationForm />

        {/* Personal note */}
        <section className="mt-16 card-surface rounded-3xl p-8">

          <h2 className="text-2xl font-bold">A note from Timothy</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            I started Solly because handing out roles by hand in my own server was a nightmare. It is still a small team,
            which means whatever you own here, you really own. If you have run a community, moderated one, or just love
            the ones you are in, say so in your email — it counts more than a perfect CV.
          </p>
          <a
            href={`mailto:${JOBS_CONTACT_EMAIL}?subject=${encodeURIComponent("Working at Solly")}`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold hover:bg-muted"
          >
            <Mail className="h-4 w-4" /> {JOBS_CONTACT_EMAIL}
          </a>
          <p className="mt-4 text-xs text-muted-foreground">
            Prefer to chat first? <Link to="/community" className="text-primary">Join the Solly Discord</Link> and say hi.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

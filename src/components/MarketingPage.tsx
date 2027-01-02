import { Link } from "@tanstack/react-router";
import { Nav } from "./Nav";
import { SiteFooter } from "./SiteFooter";
import type { SitePage } from "@/lib/site-pages";
import { Briefcase, Check, Mail, MessageCircle, Sparkles } from "lucide-react";
import { JOBS_CONTACT_EMAIL } from "@/lib/jobs";
import workspaceAsset from "@/assets/solly-startup-workspace.png.asset.json";

const DEFAULT_INCLUDED = [
  { title: "Unlimited tiers and perks", body: "Build as many tiers as your community needs, each with its own price, perks and description." },
  { title: "Your own membership page", body: "A public page at your own DisMembership link, with your name, tagline, tiers and Discord server details." },
  { title: "One link to paste anywhere", body: "Drop it in your server, your bio, a pinned message or a stream overlay — it works the same everywhere." },
  { title: "Real Stripe checkout", body: "Card payments that pay into your own connected Stripe account, not ours. Free tiers stay free forever." },
  { title: "Member records", body: "See who joined, which tier they picked and when — exportable, and only visible to you." },
  { title: "Launch and end dates", body: "Schedule a launch with a live countdown, or set an end date for a limited-run membership." },
  { title: "Discovery directory", body: "Get listed in the public DisMembership directory so people who aren't in your server can still find and support you." },
  { title: "Fundraisers", body: "Run a goal-based fundraiser with reward tiers, Kickstarter-style, alongside your memberships." },
  { title: "Bots and app marketplace", body: "One-click Discord bots plus real integrations for payouts, automation, calendars and docs." },
  { title: "Feature request hub", body: "Submit ideas and vote — under review, in progress and shipped are all visible to everyone." },
  { title: "Safe defaults", body: "Private invite links, staff-only member lists, and paid tiers off until you turn them on." },
  { title: "Human support", body: "The founders answer the email. No ticket numbers, no bots, no queue." },
];

export function MarketingPage({ page }: { page: SitePage }) {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-6 pt-16 pb-24">
        {page.slug === "careers" && (
          <img src={workspaceAsset.url} alt="DisMembership startup team collaborating in a workspace" width={1152} height={768} fetchPriority="high" className="mb-8 aspect-[3/2] w-full rounded-lg object-cover" />
        )}
        {/* Header */}
        <header className="relative overflow-hidden rounded-3xl card-surface p-8 sm:p-12">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-25 blur-2xl" />
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" />
              {page.eyebrow}
            </div>
            {page.slug === "careers" && (
              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 rounded-full bg-fest px-3 py-1.5 text-xs font-bold text-fest-foreground shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <Briefcase className="h-3 w-3" />
                We're hiring
              </Link>
            )}
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-gradient sm:text-5xl">{page.heading}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={page.cta.to} className="btn-primary inline-flex rounded-xl px-6 py-3 text-base font-semibold">
              {page.cta.label}
            </Link>
            <Link
              to="/community"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-base font-medium hover:bg-muted"
            >
              <MessageCircle className="h-4 w-4" /> Ask us in Discord
            </Link>
          </div>
        </header>

        {/* Sections */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {page.sections.map((s, i) => (
            <section key={s.title} className="card-surface rounded-2xl p-6">
              <div className="text-xs font-bold text-primary">{String(i + 1).padStart(2, "0")}</div>
              <h2 className="mt-2 text-lg font-semibold">{s.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </section>
          ))}
        </div>

        {/* Highlights */}
        <div className="mt-12 rounded-2xl border border-border bg-surface/60 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Highlights</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {page.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        {/* What's included */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold">{page.slug === "careers" ? "Where you can contribute" : "What's included"}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {page.slug === "careers" ? "Explore current openings and role requirements on our jobs board." : "Everything below is part of DisMembership today — no add-ons, no per-seat pricing, and nothing that switches off when your community grows."}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(page.included ?? DEFAULT_INCLUDED).map((item) => (
              <div key={item.title} className="card-surface rounded-2xl p-5">
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Extra detail */}
        {page.details && page.details.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {page.details.map((d) => (
              <p key={d} className="rounded-2xl border border-border bg-surface/40 p-5 text-sm text-muted-foreground">
                {d}
              </p>
            ))}
          </div>
        )}

        {/* Good to know */}
        {page.faqs && page.faqs.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold">Good to know</h2>
            <div className="mt-6 space-y-3">
              {page.faqs.map((f) => (
                <details key={f.q} className="card-surface rounded-2xl p-5">
                  <summary className="cursor-pointer text-sm font-semibold">{f.q}</summary>
                  <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}


        {/* Personal note */}
        <section className="mt-12 card-surface rounded-3xl p-8">
          <h2 className="text-xl font-bold">Talk to a person, not a support queue</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            DisMembership is still a small team, so the same people building it are the ones who answer you. Tell us
            what your community needs and it can be in a release the same week.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`mailto:${JOBS_CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              <Mail className="h-4 w-4" /> {JOBS_CONTACT_EMAIL}
            </a>
            <Link to="/jobs" className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold hover:bg-muted">
              View open jobs
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function pageHead(page: SitePage) {
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

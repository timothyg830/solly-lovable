import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { TrustedByStrip, TrustedStories } from "@/components/TrustedBy";
import { ComparisonStories } from "@/components/ComparisonStories";
import { Button } from "@/components/ui/button";

import { Check, Link2, Sparkles, Users, Zap, Shield, GraduationCap, Gamepad2, HeartHandshake, LineChart, ArrowUpRight } from "lucide-react";

const title = "Solly — Memberships for Discord communities";
const description =
  "Solly turns your Discord server into a membership: paid tiers, stacked perks, private invites, fundraisers, and one link to share.";

export const Route = createFileRoute("/")({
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
  component: Landing,
});


function Landing() {
  return (
    <div className="min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-28 text-center">
          <div className="animate-fade-up">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              Turn your Discord into a business
            </div>
            <h1 className="mx-auto max-w-4xl text-5xl font-black tracking-tight text-gradient sm:text-7xl">
              Memberships for<br/>Discord servers.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Solly gives your server paid tiers, packed perks, and one clean link to share. No coding, no bots to configure.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link to="/auth" className="btn-primary rounded-xl px-6 py-3 text-base font-semibold">Create your membership</Link>
              <a href="#how" className="rounded-xl border border-border bg-surface px-6 py-3 text-base font-medium text-foreground hover:bg-muted">See how it works</a>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Free to start · No credit card required</p>
            <TrustedByStrip />
          </div>


          {/* Mock membership card */}
          <div className="relative mx-auto mt-20 max-w-3xl animate-float">
            <div className="card-surface rounded-3xl p-8 text-left shadow-[var(--shadow-elegant)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl btn-primary flex items-center justify-center text-lg font-bold">P</div>
                  <div>
                    <div className="text-sm text-muted-foreground">solly.link/</div>
                    <div className="font-semibold">pixel-forge</div>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
                  <Check className="h-3 w-3" /> Live
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { name: "Supporter", price: "$5", perks: ["Members chat", "Custom role"], featured: false },
                  { name: "Pro", price: "$15", perks: ["All perks", "Weekly stream", "Early access"], featured: true },
                  { name: "Founder", price: "$45", perks: ["Everything", "1:1 monthly", "Founder role"], featured: false },
                ].map((t) => (
                  <div key={t.name} className={`rounded-2xl border p-4 ${t.featured ? "border-primary bg-primary/10" : "border-border bg-surface/50"}`}>
                    {t.featured && <div className="mb-2 inline-block rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">POPULAR</div>}
                    <div className="text-sm text-muted-foreground">{t.name}</div>
                    <div className="mt-1 text-2xl font-bold">{t.price}<span className="text-xs font-normal text-muted-foreground">/mo</span></div>
                    <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                      {t.perks.map((p) => <li key={p} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3 w-3 text-accent" />{p}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10 rounded-[3rem] bg-[var(--gradient-mesh)] opacity-40 blur-3xl" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <div className="text-sm font-semibold uppercase tracking-widest text-primary">How Solly works</div>
          <h2 className="mt-3 text-4xl font-bold text-gradient sm:text-5xl">Three steps. One link.</h2>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            { icon: Sparkles, title: "1. Design your tiers", desc: "Name them, price them, and stack them with perks — from private channels to 1:1 calls." },
            { icon: Link2, title: "2. Grab your Solly link", desc: "Every membership gets a public page at solly.link/your-name. Paste it in your server, bio, or stream." },
            { icon: Users, title: "3. Fans join in seconds", desc: "Members sign up, pick a tier, and land right back in your Discord — no friction." },
          ].map((s) => (
            <div key={s.title} className="card-surface rounded-2xl p-6">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Zap, title: "Perk stacks", desc: "Bundle roles, channels, streams, and shoutouts into tiers your fans can't refuse." },
            { icon: Shield, title: "Owner-only controls", desc: "Row-level security by default. Only you can edit your memberships and see who joined." },
            { icon: Users, title: "Member CRM", desc: "See every member, their tier, and when they joined — right from your dashboard." },
            { icon: Link2, title: "Custom slugs", desc: "Claim a link like solly.link/your-community. Perfect for Discord, TikTok bios, and stream overlays." },
            { icon: Sparkles, title: "Discord-native", desc: "Built for creators, mods, and gaming communities. Dark UI that fits your world." },
            { icon: Check, title: "Free to launch", desc: "Ship your first membership without paying a cent. Upgrade only when you're earning." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-surface/60 p-6 transition hover:bg-surface">
              <f.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <div className="text-sm font-semibold uppercase tracking-widest text-primary">Who Solly is for</div>
          <h2 className="mt-3 text-4xl font-bold text-gradient sm:text-5xl">Built for every kind of server.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Creators, guilds, study groups, and schools all run the same way on Discord — Solly just gives each of them
            the tiers and roles they were handing out by hand.
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Sparkles, title: "Creators", desc: "Package streams, early access, and private channels into tiers.", to: "/creators" },
            { icon: Gamepad2, title: "Gaming guilds", desc: "Collect clan dues and run seasonal supporter passes.", to: "/gaming" },
            { icon: GraduationCap, title: "Schools", desc: "Clubs, class groups, and teams with verified student roles — free for educators.", to: "/schools" },
            { icon: HeartHandshake, title: "Fundraisers", desc: "Goals, rewards, and payouts to your own Stripe account.", to: "/fundraising" },
          ].map((c) => (
            <Link key={c.title} to={c.to} className="card-surface group rounded-2xl p-6 transition hover:border-primary/60">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <c.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">{c.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{c.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-primary opacity-0 transition group-hover:opacity-100">
                Learn more →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Deeper details */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card-surface rounded-2xl p-7">
            <LineChart className="h-6 w-6 text-primary" />
            <h3 className="mt-4 text-lg font-semibold">Know your community</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Every join is recorded with the tier and the date, so you can see growth, spot churn, and reward the people
              who have been there since day one.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-7">
            <Shield className="h-6 w-6 text-primary" />
            <h3 className="mt-4 text-lg font-semibold">Invites stay private</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Your Discord invite is never printed on a public page. It is revealed only to members who joined a tier and
              to you, the owner.
            </p>
          </div>
          <div className="card-surface rounded-2xl p-7">
            <Zap className="h-6 w-6 text-primary" />
            <h3 className="mt-4 text-lg font-semibold">Launch on your date</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Schedule a launch with a live countdown and, for limited runs, an end date — perfect for seasons, cohorts,
              and school terms.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-6 py-24">
        <h2 className="text-center text-4xl font-bold text-gradient sm:text-5xl">Questions, answered.</h2>
        <div className="mt-12 space-y-4">
          {[
            { q: "Do I need a bot to use Solly?", a: "No. Solly works with just a link. If you want tier-to-role automation, you can install Solly Bot from the dashboard." },
            { q: "How much does it cost?", a: "Free to launch with unlimited free tiers. Paid tiers and payouts unlock with Solly Stripe." },
            { q: "Can a school use this?", a: "Yes — Solly for Schools gives clubs and class groups verified roles with payments off by default, free for verified educators." },
            { q: "Where does the money go?", a: "Straight to your own Stripe account. Solly never holds your payouts." },
            { q: "Can I edit a membership later?", a: "Any time. Rename tiers, change prices, add perks, or close a limited membership from the dashboard." },
          ].map((f) => (
            <div key={f.q} className="rounded-2xl border border-border bg-surface/60 p-6">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <TrustedStories />
      <ComparisonStories />

      <section aria-labelledby="automatool-review-title" className="border-y border-border bg-surface/40">
        <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
          <h2 id="automatool-review-title" className="text-xs font-semibold uppercase tracking-widest text-accent">Reviewed on Automatool</h2>
          <figure className="mt-6">
            <blockquote className="text-xl font-medium leading-relaxed text-foreground sm:text-2xl">
              “Tried Solly to add paid tiers to my Discord, setup was straightforward and it handles Stripe billing and role gating without fuss”
            </blockquote>
            <figcaption className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-semibold text-foreground">— IceBreaker</span>
              <span className="text-muted-foreground">on Automatool</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 py-24">
        <div className="card-surface relative overflow-hidden rounded-3xl p-12 text-center">
          <div className="absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-30 blur-2xl" />
          <h2 className="text-4xl font-bold text-gradient sm:text-5xl">Your community is worth it.</h2>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">Start free, launch in under 5 minutes, and share one link with your server.</p>
          <Link to="/auth" className="btn-primary mt-8 inline-flex rounded-xl px-8 py-3.5 text-base font-semibold">Start with Solly</Link>
        </div>
      </section>

      <SiteFooter>
        <section aria-labelledby="bigboldapps-title" className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-border pb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">We also made</p>
            <h2 id="bigboldapps-title" className="mt-2 text-2xl font-bold">BIGBOLDAPPS</h2>
            <p className="mt-2 text-sm text-muted-foreground">Our startup platform.</p>
          </div>
          <Button variant="outline" asChild>
            <a href="https://app-clubhouse-grow.lovable.app" target="_blank" rel="noopener noreferrer">Explore BIGBOLDAPPS <ArrowUpRight /></a>
          </Button>
        </section>
        <div className="mb-10 flex flex-wrap items-center justify-center gap-4">
          {/* tinystartups · Launched on Tiny Startups */}
          <a
            href="https://www.tinystartups.com/startup/solly"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3.5 rounded-[14px] px-5 py-3.5 no-underline"
            style={{
              background: 'linear-gradient(#fff,#fff) padding-box, linear-gradient(90deg,#3525E6,#D81FE0,#22B8F0) border-box',
              border: '2px solid transparent',
              color: '#0E0B1F',
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            <svg width="56" height="56" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="tsg-badge" x1="0.1" y1="0" x2="0.9" y2="1">
                  <stop offset="0%" stopColor="#3525E6" />
                  <stop offset="55%" stopColor="#D81FE0" />
                  <stop offset="100%" stopColor="#22B8F0" />
                </linearGradient>
              </defs>
              <path
                d="M50 6C52 32 68 48 94 50C68 52 52 68 50 94C48 68 32 52 6 50C32 48 48 32 50 6Z"
                fill="url(#tsg-badge)"
              />
            </svg>
            <span className="flex flex-col" style={{ lineHeight: 1.15 }}>
              <span
                className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: '#6A6585' }}
              >
                Launched on
              </span>
              <span className="text-[22px] font-extrabold tracking-[-0.025em]">Tiny Startups</span>
              <span className="mt-1 text-[11px]" style={{ color: '#6A6585' }}>
                tinystartups.com
              </span>
            </span>
          </a>

          {/* Startup Fame featured badge */}
          <a
            href="https://startupfa.me/s/solly-grow-your-community.lovable.app-102?utm_source=solly-grow-your-community.lovable.app"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center"
          >
            <img
              src="https://startupfa.me/badges/featured/default.webp"
              alt="Solly - Featured on Startup Fame"
              width="171"
              height="54"
            />
          </a>

          {/* Idea Kiln featured badge */}
          <a
            href="https://ideakiln.com/ideas/solly"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center"
          >
            <img
              src="https://ideakiln.com/light.svg"
              alt="Featured on Idea Kiln"
              width="200"
              height="54"
            />
          </a>


          {/* BuiltByIndies featured badge */}
          <a
            href="https://builtbyindies.com/products/solly?utm_source=badge&utm_medium=embed&utm_campaign=live"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center"
          >
            <img
              src="https://builtbyindies.com/badge/d5260ff4-1f24-46b4-815c-3b5ba745312c.svg"
              alt="BuiltByIndies"
              width="250"
              height="60"
            />
          </a>

          {/* Product Hunt embed badge */}
          <a
            href="https://www.producthunt.com/products/solly?embed=true&utm_source=embed&utm_medium=post_embed"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 rounded-xl border border-[rgb(224,224,224)] bg-white px-4 py-3 no-underline shadow-[rgba(0,0,0,0.05)_0px_2px_8px]"
            style={{ color: 'rgb(26,26,26)', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}
          >
            <img
              src="https://ph-files.imgix.net/7558d5c5-a474-471a-af71-5953598652ef.png?auto=compress,format&codec=mozjpeg&cs=strip&fit=crop&h=80&w=80"
              alt="Solly on Product Hunt"
              width="48"
              height="48"
              className="rounded-lg object-cover"
            />
            <span className="flex flex-col text-left">
              <span className="text-[15px] font-semibold leading-tight">Solly</span>
              <span className="mt-0.5 text-[13px] text-[rgb(102,102,102)] leading-snug">Memberships for Discord servers</span>
            </span>
            <span
              className="ml-2 inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-white"
              style={{ background: 'rgb(255,97,84)' }}
            >
              Check it out on Product Hunt →
            </span>
          </a>
        </div>
      </SiteFooter>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import foundersAsset from "@/assets/founders.jpg.asset.json";
import { JOBS_CONTACT_EMAIL } from "@/lib/jobs";
import { Mail, MessageCircle, Sparkles, Check } from "lucide-react";

const title = "About DisMembership — founded by Timothy Gboluaje and Sochima Dike";
const description =
  "DisMembership was founded by Timothy Gboluaje and Sochima Dike to turn Discord communities into real memberships. Our story, values, timeline and how we build.";

export const Route = createFileRoute("/about")({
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
  component: AboutPage,
});

const founders = [
  {
    name: "Timothy Gboluaje",
    role: "Co-founder · Product & engineering",
    bio: "Timothy runs the product. He was handing out roles by hand in his own Discord server, one member at a time, and got tired of it — so he built the first version of DisMembership to do it for him. He writes most of the code, answers most of the emails, and ships releases weekly.",
    doing: ["Membership pages and tiers", "Stripe payouts and checkout", "Every reply to timgboluaje@gmail.com"],
  },
  {
    name: "Sochima Dike",
    role: "Co-founder · Community & design",
    bio: "Sochima looks after the people side. He spends his days inside community servers, watching how members actually behave, and turns that into the way DisMembership looks and feels — the onboarding, the perks, the wording on every button.",
    doing: ["Community and the DisMembership Discord", "Design, layout and copy", "Creator interviews and feedback"],
  },
];

const values = [
  { title: "Communities first, payments second", body: "DisMembership is not a payment tool with a Discord feature bolted on. Everything starts with what a community actually needs, then we work out how the money should move." },
  { title: "Free should be genuinely useful", body: "A free membership on DisMembership is not a demo. Tiers, perks, a public page, a shareable link and the directory all work without a card." },
  { title: "No dark patterns", body: "No fake urgency, no hidden fees, no locking your members behind a wall you cannot open. If you leave, your members are still yours." },
  { title: "Ship in days, not quarters", body: "We release weekly. A good suggestion in the Discord on Monday is often live by Friday." },
  { title: "Say it in plain words", body: "No jargon in the product, the emails or the docs. If a sentence needs explaining, we rewrite it." },
  { title: "Answer like a human", body: "Two founders, one inbox. You will never get an auto-reply with a ticket number from us." },
];

const timeline = [
  { when: "The itch", what: "Timothy is manually giving roles to supporters in his own server and losing track of who paid for what." },
  { when: "First build", what: "A weekend prototype: one page, three tiers, one link to paste in a server. Friends start using it the same week." },
  { when: "Sochima joins", what: "The product gets a real design language, an onboarding flow and a Discord community around it." },
  { when: "Payments", what: "Real Stripe checkout arrives, with money going straight to the creator's own Stripe account instead of ours." },
  { when: "Beyond memberships", what: "Fundraisers, the public discovery directory, the feature request hub, and DisMembership for Schools." },
  { when: "Public release", what: "Where we are now — DisMembership is fully launched, open to everyone, still small, still reading every message." },
];

const numbers = [
  { k: "2", v: "Founders" },
  { k: "88", v: "Open remote roles" },
  { k: "Weekly", v: "Releases" },
  { k: "0%", v: "Fee on free tiers" },
];

const faqs = [
  { q: "Is DisMembership a company or a side project?", a: "It is a real product with a real roadmap, built by a small founding team. We are deliberately small so that the people building DisMembership are the same people you talk to." },
  { q: "Who owns the members and the money?", a: "You do. Members join your Discord server, and paid tiers pay into your own connected Stripe account — DisMembership never sits between you and your community." },
  { q: "Why Discord?", a: "Because that is where communities already live. We would rather make the place people already love work better than ask them to move." },
  { q: "Is DisMembership fully launched?", a: "Yes — DisMembership is a public release. Everything on the site works and is safe to use with real members and real money, and we keep shipping improvements every week." },
  { q: "How do I reach the founders?", a: "Email timgboluaje@gmail.com or join the DisMembership Discord and say hi in the general channel. Both reach us directly." },
];

export function AboutPage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-6 pt-16 pb-24">
        <header className="relative overflow-hidden rounded-3xl card-surface p-8 sm:p-12">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[var(--gradient-mesh)] opacity-25 blur-2xl" />
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" /> About DisMembership
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-gradient sm:text-5xl">
            Two friends, one Discord server, and a very annoying job to automate.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            DisMembership was founded by <strong className="text-foreground">Timothy Gboluaje</strong> and{" "}
            <strong className="text-foreground">Sochima Dike</strong>. It started because handing out roles and keeping
            track of supporters by hand is miserable — and because the communities doing it deserved better tools than a
            pinned message and a spreadsheet.
          </p>
        </header>

        {/* Founders photo */}
        <section className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <figure className="overflow-hidden rounded-3xl border border-border">
            <img
              src={foundersAsset.url}
              alt="DisMembership founders Timothy Gboluaje and Sochima Dike together"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <figcaption className="border-t border-border bg-surface/70 px-5 py-3 text-xs text-muted-foreground">
              Timothy Gboluaje (left) and Sochima Dike (right) — the founders of DisMembership.
            </figcaption>
          </figure>
          <div className="card-surface rounded-3xl p-7">
            <h2 className="text-2xl font-bold">Why we built it</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Every community we were part of had the same problem. Someone supports you, you promise them a role, a
              private channel and early access — and then you forget, or they cancel and keep the perks, or you spend
              your evening checking DMs against a list of names.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              DisMembership does that part for you. You describe your tiers and perks once, DisMembership gives you one link, you paste
              it in your server, and everything after that — joins, payments, roles, records — happens on its own.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              We are not trying to build the biggest creator platform. We are trying to build the one that community
              owners actually recommend to each other.
            </p>
          </div>
        </section>

        {/* Numbers */}
        <div className="mt-10 grid gap-3 sm:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.v} className="card-surface rounded-2xl p-5">
              <div className="text-2xl font-black">{n.k}</div>
              <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{n.v}</div>
            </div>
          ))}
        </div>

        {/* Founder cards */}
        <section className="mt-14">
          <h2 className="text-2xl font-bold">The founders</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {founders.map((f) => (
              <article key={f.name} className="card-surface rounded-2xl p-6">
                <h3 className="text-lg font-semibold">{f.name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-primary">{f.role}</p>
                <p className="mt-3 text-sm text-muted-foreground">{f.bio}</p>
                <ul className="mt-4 space-y-1.5">
                  {f.doing.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {d}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Values */}
        <section className="mt-14">
          <h2 className="text-2xl font-bold">What we believe</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {values.map((v, i) => (
              <div key={v.title} className="card-surface rounded-2xl p-6">
                <div className="text-xs font-bold text-primary">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="mt-2 font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section className="mt-14">
          <h2 className="text-2xl font-bold">How DisMembership got here</h2>
          <ol className="mt-6 space-y-4 border-l border-border pl-6">
            {timeline.map((t) => (
              <li key={t.when} className="relative">
                <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-primary" />
                <div className="text-sm font-semibold">{t.when}</div>
                <p className="mt-1 text-sm text-muted-foreground">{t.what}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="text-2xl font-bold">Questions people ask us</h2>
          <div className="mt-6 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="card-surface rounded-2xl p-5">
                <summary className="cursor-pointer text-sm font-semibold">{f.q}</summary>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="mt-14 card-surface rounded-3xl p-8">
          <h2 className="text-xl font-bold">Say hello</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Tell us about your community — how many people, what you already give them, and what you wish you could
            charge for. We reply personally, usually the same day.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`mailto:${JOBS_CONTACT_EMAIL}?subject=${encodeURIComponent("Hello DisMembership")}`}
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Mail className="h-4 w-4" /> {JOBS_CONTACT_EMAIL}
            </a>
            <Link
              to="/community"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              <MessageCircle className="h-4 w-4" /> Join the DisMembership Discord
            </Link>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              Work with us — 88 remote roles
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
